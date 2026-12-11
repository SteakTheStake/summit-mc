"""Resolve a Vault recipe against the two published main packs and reviewed add-ons."""
import hashlib
import json
import re
import threading
from pathlib import Path
from streamzip import Download, Entry, index_archive

FEATURES = {
    "models": ("Custom block models", "Use the pack’s optional crop, ore and decorative block geometry."),
    "leaves": ("Bushy leaves", "Give tree crowns layered foliage. Switch off for cubic leaves."),
    "grass": ("3D grass", "Add dimensional grass blades and turf along grass-block edges."),
    "tools": ("3D tools", "Use sculpted tools in hand and in your inventory."),
    "pbr": ("Shader materials", "Include LabPBR normal and specular maps for compatible shaders."),
    "sounds": ("Custom sounds", "Include pack audio and available sound add-ons for selected mods."),
}
VERSIONS = {
    "3.0": ("Java 26.3 · format 97.1", tuple(FEATURES)),
    "2.2.6": ("Legacy · pack formats 16–61", ("leaves", "pbr", "sounds")),
}
PRESETS = {
    "balanced": ("Balanced", "Bushy foliage and shader materials with sprite tools.", {"models","leaves","grass","pbr","sounds"}),
    "showcase": ("Showcase", "Every available visual and audio feature.", set(FEATURES)),
    "lightweight": ("Lightweight", "Core textures with simple foliage and standard lighting.", set()),
}
LEGACY = {"eatinganimation": "Eating Animation", "fallingleaves": "Falling Leaves", "stellaris": "Stellaris",
          "terrainslabs": "Terrain Slabs", "timberframe": "Timberframe", "visuality": "Visuality", "waystones": "Waystones"}
CORE = {"minecraft", "realms", "respackopts", "summitmc", "limitless_prism", "summitMc"}
LOADER_DIRS = {"polytone": "polytone", "puzzle": "puzzle", "etf": "entity_texture_features", "emf": "entity_model_features"}
PATCHES = Path(__file__).with_name("colormaps")
LEAF = re.compile(r"assets/minecraft/blockstates/([^/]+_leaves)\.json$")
BACKING = "assets/respackopts/variants/summitmc/"


def encoded(obj):
    return json.dumps(obj, ensure_ascii=False, indent=2).encode("utf8")


def csv(value):
    values = value.split(",") if value else []
    if any(not item for item in values) or len(set(values)) != len(values):
        raise ValueError("Choose each option once.")
    return set(values)


class Library:
    def __init__(self, directory):
        self.directory = Path(directory)
        self.mods = json.loads((self.directory / "catalog.json").read_bytes())["packs"]
        self.indexes = {}
        self.lock = threading.Lock()
        self.patches = {"assets/minecraft/polytone/colormaps/" + p.name: Entry.literal(p.read_bytes()) for p in PATCHES.glob("*.json")}
        self.catalog = {"features": {k: {"name": v[0], "description": v[1]} for k, v in FEATURES.items()}, "versions": []}
        for version, (target, features) in VERSIONS.items():
            mods = ({k: v["label"] for k, v in self.mods.items() if k != "_shared"} if version == "3.0" else LEGACY)
            self.catalog["versions"].append({
                "id": version, "target": target, "features": features,
                "presets": [{"id": k, "name": name, "description": desc if version == "3.0" else
                            ("Bushy leaves, shader materials and sounds." if k == "balanced" else desc),
                            "features": [f for f in features if f in enabled]}
                            for k, (name, desc, enabled) in PRESETS.items() if version == "3.0" or k != "showcase"],
                "mods": [{"id": k, "name": name, "dependencies": self.mods[k]["dependencies"] if version == "3.0" else []}
                         for k, name in sorted(mods.items(), key=lambda pair: pair[1].casefold())],
            })

    def archive(self, name):
        with self.lock:
            if name not in self.indexes:
                self.indexes[name] = index_archive(self.directory / name)
            return self.indexes[name]

    def selection(self, args):
        if set(args) - {"version", "preset", "features", "mods", "kind"} or any(len(vals) != 1 for vals in args.values()):
            raise ValueError("Invalid download options.")
        get = lambda key, default: args.get(key, [default])[0]
        version = get("version", "3.0")
        spec = next((v for v in self.catalog["versions"] if v["id"] == version), None)
        if not spec:
            raise ValueError("Unknown pack version.")
        preset = get("preset", "balanced")
        default = next((p for p in spec["presets"] if p["id"] == preset), None)
        if not default:
            raise ValueError("Unknown preset for this release.")
        features = csv(get("features", ",".join(default["features"])))
        mods = csv(get("mods", ""))
        known = {m["id"] for m in spec["mods"]}
        if features - set(spec["features"]) or mods - known:
            raise ValueError("This release does not contain one of the selected options.")
        if version == "3.0" and features & {"leaves", "grass"} and "models" not in features:
            raise ValueError("Enable custom block models to use dimensional foliage.")
        kind = get("kind", "pack")
        if kind not in ("pack", "compat") or (kind == "compat" and not mods):
            raise ValueError("Select at least one mod for a compatibility ZIP.")
        ordered = []
        visited = set()
        def visit(mod):
            if mod in visited:
                return
            visited.add(mod)
            if version == "3.0":
                for dep in sorted(self.mods[mod]["dependencies"]):
                    visit(dep)
            ordered.append(mod)
        for mod in sorted(mods):
            visit(mod)
        return {"version": version, "preset": preset, "features": sorted(features), "mods": sorted(mods),
                "includedMods": ordered, "kind": kind}

    def download(self, recipe):
        version = recipe["version"]
        enabled = set(recipe["features"])
        full = recipe["kind"] == "pack"
        modern = version == "3.0"
        mods = recipe["includedMods"]
        namespaces = set(mods)
        if modern:
            for mod in mods:
                namespaces.update(self.mods[mod]["namespaces"])
        base = self.archive("release-" + version + ".zip")
        result = {}
        for name, entry in base.items():
            if not name.startswith("assets/"):
                result[name] = entry
                continue
            _, namespace, tail = name.split("/", 2)
            if namespace in CORE:
                if not full:
                    continue
                if modern and namespace == "minecraft":
                    loader = LOADER_DIRS.get(tail.partition("/")[0])
                    if tail.startswith("optifine/ctm/"):
                        loader = "continuity"
                    elif tail.startswith("optifine/random/"):
                        loader = "entity_texture_features"
                    if loader in self.mods and loader not in mods:
                        continue
            elif namespace not in namespaces:
                continue
            result[name] = entry
        if modern and mods:
            for key in ["_shared", *mods]:
                self.overlay(result, key + ".zip")
                if "sounds" in enabled and self.mods[key].get("audio"):
                    self.overlay(result, key + ".audio.zip")
        if modern and "tools" in enabled:
            self.tools(result, full, namespaces - CORE)
        if modern:
            self.modern_options(result, enabled, full, mods)
            for name, entry in self.patches.items():
                if name in result:
                    result[name] = entry
        if "leaves" not in enabled:
            # Let each release's client supply its own native cubic leaf model, tint and state.
            # Only tree blockstates identify a leaf family. Bamboo and helper parents stay intact.
            for name in base:
                match = LEAF.fullmatch(name)
                if match:
                    model = f"assets/minecraft/models/block/{match[1]}.json"
                    for path in (name, model, name + ".rpo", model + ".rpo"):
                        result.pop(path, None)
        if "sounds" not in enabled or "pbr" not in enabled:
            for name in list(result):
                if ("sounds" not in enabled and ("/sounds/" in name or name.endswith(("/sounds.json", "/sounds.json.rpo", ".ogg")))) or (
                    "pbr" not in enabled and re.search(r"_[ns]\.png(?:\.(?:mcmeta|rpo))*$", name)):
                    del result[name]
        if not modern and not full:
            # Legacy mod integrations do not consume the original main pack GUI options.
            for name in ("respackopts.json5", "athena_ctm.json", "fusion_ctm.json"):
                result.pop(name, None)
        digest = hashlib.sha256(encoded(recipe)).hexdigest()[:10]
        prefix = "Compatibility" if not full else "Custom"
        title = f"Limitless Prism {version} | {prefix} {recipe['preset'].title()}"
        metadata = json.loads(base["pack.mcmeta"].read())
        metadata["pack"]["description"] = title
        result["pack.mcmeta"] = Entry.literal(encoded(metadata))
        result["summitmc-vault.json"] = Entry.literal(encoded(recipe))
        return f"Limitless-Prism-{version}-{prefix}-{recipe['preset']}-{digest}.zip", Download(result)

    def overlay(self, result, archive):
        for name, entry in self.archive(archive).items():
            if not name.startswith("assets/"):
                continue
            if name in result and "/lang/" in name and name.endswith(".json"):
                merged = json.loads(result[name].read())
                merged.update(json.loads(entry.read()))
                entry = Entry.literal(encoded(merged))
            result[name] = entry

    def tools(self, result, full, mod_namespaces):
        archive = self.archive("tools-3d.zip")
        pending = [name for name in archive if "/items/" in name and (
            name.split("/")[1] in mod_namespaces or (full and name.startswith("assets/minecraft/"))
        )]
        visited = set()
        while pending:
            name = pending.pop()
            if name in visited:
                continue
            visited.add(name)
            entry = archive[name]
            result[name] = entry
            # The add-on uses standard resource IDs in item dispatches, model parents and textures.
            resource_ids = set(re.findall(rb'"([a-z0-9_.-]+):([a-z0-9_./-]+)"', entry.read()))
            for raw_ns, raw_path in sorted(resource_ids):
                resource = "assets/" + raw_ns.decode()
                path = raw_path.decode()
                model = f"{resource}/models/{path}.json"
                if model in archive and model not in visited:
                    pending.append(model)
                texture = f"{resource}/textures/{path}"
                self.tool_texture(result, archive, texture)
        if full:
            self.tool_texture(result, archive, "assets/minecraft/textures/entity/trident/trident")

    @staticmethod
    def tool_texture(result, archive, stem):
        for suffix in (".png", "_n.png", "_s.png", "_e.png"):
            name = stem + suffix
            if name in archive:
                result[name] = archive[name]
                if name + ".mcmeta" in archive:
                    result[name + ".mcmeta"] = archive[name + ".mcmeta"]

    @staticmethod
    def modern_options(result, enabled, full, mods):
        config = json.loads(result["respackopts.json5"].read())
        config["id"] = "summitMcVault" if full else "summitMcVaultCompat"
        conf = config["conf"]
        conf["models"]["blockDetails"]["default"] = "models" in enabled
        conf["foliage"]["leaves"]["default"] = "lush" if "leaves" in enabled else "cubic"
        conf["foliage"]["performanceLeaves"]["default"] = False
        conf["foliage"]["grass"]["default"] = "lush" if "grass" in enabled else "simple"
        conf["foliage"]["grassFringe"]["default"] = "grass" in enabled
        conf["atmosphere"]["customSounds"]["default"] = "sounds" in enabled
        result["respackopts.json5"] = Entry.literal(encoded(config))
        # Resolve the release's declared geometry fallbacks even without Respackopts installed.
        for name in list(result):
            if not name.startswith("assets/minecraft/") or not name.endswith(".rpo") or name.endswith("/.rpo"):
                continue
            target = name[:-4]
            rule = json.loads(result[name].read())
            condition = rule.get("condition", "")
            disabled = ("models" not in enabled and "models.blockDetails" in condition) or (
                "grass" not in enabled and "foliage.grass" in condition)
            if "fusion" not in mods and "version('fusion'," in condition and "fallback" in rule:
                disabled = True
            if disabled:
                fallback = result.get(rule.get("fallback"))
                result.pop(name)
                if fallback:
                    result[target] = fallback
                else:
                    result.pop(target, None)
        if "leaves" not in enabled:
            return
        for name in list(result):
            match = LEAF.fullmatch(name)
            if not match:
                continue
            species = match[1]
            tail = f"blockstates/{species}.json"
            selected = BACKING + "performance_leaves_disabled/" + tail
            rotated = BACKING + "polytone_leaf_rotation/performance_leaves_disabled/" + tail
            if selected in result:
                result[name] = result[selected]
                result.pop(name + ".rpo", None)
                if rotated in result:
                    result[name + ".rpo"] = Entry.literal(encoded({"condition": "!version('polytone', '*')", "fallback": rotated}))
            elif f"assets/minecraft/models/block/{species}.json" in result:
                result[name] = Entry.literal(encoded({"variants": {"": {"model": f"minecraft:block/{species}"}}}))
                result.pop(name + ".rpo", None)
