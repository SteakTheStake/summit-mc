"""Run with VAULT_DATA pointing at a verified source directory."""
import io
import json
import os
import tempfile
import unittest
from pathlib import Path
from zipfile import ZipFile
from packs import Library
from streamzip import Download, Entry


class StreamTests(unittest.TestCase):
    def test_zip64_directory(self):
        entry = Entry.literal(b"ok")
        download = Download({str(i): entry for i in range(65536)})
        output = io.BytesIO()
        download.write(output)
        self.assertEqual(download.size, output.tell())
        with ZipFile(output) as archive:
            self.assertEqual(len(archive.infolist()), 65536)
            self.assertEqual(archive.read("65535"), b"ok")


@unittest.skipUnless(os.environ.get("VAULT_DATA"), "requires verified pack sources")
class PackTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.library = Library(Path(os.environ["VAULT_DATA"]))

    def build(self, **options):
        recipe = self.library.selection({k: [v] for k, v in options.items()})
        name, download = self.library.download(recipe)
        self.assertIn(recipe["version"], name)
        output = self.enterContext(tempfile.TemporaryFile())
        download.write(output)
        self.assertEqual(output.tell(), download.size)
        archive = self.enterContext(ZipFile(output))
        self.assertIsNone(archive.testzip())
        self.assertEqual(json.loads(archive.read("summitmc-vault.json")), recipe)
        return archive

    def test_lightweight(self):
        z = self.build(preset="lightweight")
        for species in ("oak", "pale_oak", "orange_poplar"):
            self.assertNotIn(f"assets/minecraft/blockstates/{species}_leaves.json", z.NameToInfo)
            self.assertNotIn(f"assets/minecraft/models/block/{species}_leaves.json", z.NameToInfo)
        self.assertIn("assets/minecraft/models/block/bamboo_large_leaves.json", z.NameToInfo)
        self.assertNotIn("assets/minecraft/blockstates/short_grass.json", z.NameToInfo)
        self.assertFalse(any(k.endswith(("_s.png", "_n.png", ".ogg")) or "/optifine/ctm/" in k for k in z.NameToInfo))
        tile = "textures/block/andesite.png"
        self.assertEqual(z.read("assets/minecraft/" + tile), z.read("assets/respackopts/variants/summitmc/single_tile/" + tile))

    def test_showcase(self):
        z = self.build(preset="showcase", mods="polytone")
        self.assertIn("assets/minecraft/blockstates/short_grass.json", z.NameToInfo)
        self.assertIn(b"field_gear", z.read("assets/minecraft/items/diamond_pickaxe.json"))
        self.assertIn(b"r.noise", z.read("assets/minecraft/polytone/colormaps/grass.json"))
        self.assertIn("assets/minecraft/textures/block/oak_planks_n.png", z.NameToInfo)
        self.assertNotIn("assets/betterend/items/aeternium_axe.json", z.NameToInfo)
        self.assertNotIn("assets/minecraft/models/item/field_gear/betterend/aeternium_axe__aeternium_axe.json", z.NameToInfo)

    def test_separate_mod_resources(self):
        z = self.build(kind="compat", mods="betterend,supplementaries", preset="showcase")
        recipe = json.loads(z.read("summitmc-vault.json"))
        self.assertIn("farmersdelight", recipe["includedMods"])
        self.assertIn("assets/betterend/items/aeternium_axe.json", z.NameToInfo)
        self.assertIn("assets/minecraft/models/item/field_gear/betterend/aeternium_axe__aeternium_axe.json", z.NameToInfo)
        self.assertNotIn("assets/minecraft/items/diamond_pickaxe.json", z.NameToInfo)
        self.assertNotIn("assets/betternether/items/cincinnasite_axe.json", z.NameToInfo)
        self.assertTrue(any(k.endswith(".ogg") for k in z.NameToInfo))

    def test_legacy(self):
        z = self.build(version="2.2.6", preset="lightweight", mods="visuality")
        self.assertTrue(any(k.startswith("assets/visuality/") for k in z.NameToInfo))
        self.assertFalse(any(k.startswith("assets/waystones/") for k in z.NameToInfo))
        self.assertNotIn("assets/minecraft/blockstates/oak_leaves.json", z.NameToInfo)
        self.assertEqual(json.loads(z.read("pack.mcmeta"))["pack"]["pack_format"], 61)
        self.assertNotIn("PIN.lnk", z.NameToInfo)

    def test_invalid_choices(self):
        for args in ({"version": "future"}, {"kind": "compat"}, {"mods": "unknown"}, {"version": "2.2.6", "features": "tools"},
                     {"features": "leaves"}, {"preset": "unknown"}, {"mods": "iris,iris"}):
            with self.subTest(args=args), self.assertRaises(ValueError):
                self.library.selection({k: [v] for k, v in args.items()})


if __name__ == "__main__":
    unittest.main()

