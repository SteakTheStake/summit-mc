"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

type Preset = {
  id: string;
  name: string;
  description: string;
  features: string[];
};
type Mod = { id: string; name: string; dependencies: string[] };
type Version = {
  id: string;
  target: string;
  features: string[];
  presets: Preset[];
  mods: Mod[];
};
type Feature = { name: string; description: string };
type Catalog = { versions: Version[]; features: Record<string, Feature> };

function Choices({
  version,
  descriptions,
}: {
  version: Version;
  descriptions: Catalog["features"];
}) {
  const initial = version.presets[0];
  const [presetId, setPreset] = useState(initial.id);
  const [features, setFeatures] = useState(initial.features);
  const [mods, setMods] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const preset = version.presets.find((p) => p.id === presetId)!;
  const customized = version.features.some(
    (id) => features.includes(id) !== preset.features.includes(id),
  );
  const nameMap = useMemo(
    () => new Map(version.mods.map((mod) => [mod.id, mod])),
    [version],
  );
  const required = useMemo(() => {
    const included = new Set<string>(mods);
    function visit(id: string) {
      for (const dep of nameMap.get(id)?.dependencies ?? []) {
        if (!included.has(dep)) {
          included.add(dep);
          visit(dep);
        }
      }
    }
    mods.forEach(visit);
    return Array.from(included).filter((id) => !mods.includes(id));
  }, [mods, nameMap]);
  const filtered = version.mods.filter((mod) =>
    (mod.name + " " + mod.id)
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  function toggleFeature(id: string) {
    setFeatures((current) => {
      if (!current.includes(id)) return [...current, id];
      return current.filter(
        (f) =>
          f !== id && !(id === "models" && (f === "grass" || f === "leaves")),
      );
    });
  }
  function applyPreset(p: Preset) {
    setPreset(p.id);
    setFeatures(p.features);
  }
  function href(kind: string) {
    const args = new URLSearchParams({
      version: version.id,
      preset: presetId,
      features: features.join(","),
      mods: mods.join(","),
      kind,
    });
    return "/api/vault/download?" + args.toString();
  }

  return (
    <div className="craft-layout">
      <div className="craft-controls">
        <fieldset className="craft-section">
          <legend>Starting preset</legend>
          <div className="craft-presets">
            {version.presets.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={p.id === presetId}
                onClick={() => applyPreset(p)}
              >
                <span>{p.name}</span>
                <small>{p.description}</small>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="craft-section">
          <legend>Pack features</legend>
          <div className="craft-features">
            {version.features.map((id) => {
              const needsModels =
                version.features.includes("models") &&
                !features.includes("models") &&
                (id === "leaves" || id === "grass");
              return (
                <label
                  key={id}
                  className={
                    "feature-choice" + (needsModels ? " unavailable" : "")
                  }
                >
                  <span className="craft-slot">
                    <Image
                      width="36"
                      height="36"
                      alt=""
                      src={"/prism/workbench/" + id + ".png"}
                    />
                  </span>
                  <span>
                    <strong>{descriptions[id].name}</strong>
                    <small>
                      {needsModels
                        ? "Enable custom block models first."
                        : descriptions[id].description}
                    </small>
                  </span>
                  <input
                    type="checkbox"
                    checked={features.includes(id)}
                    disabled={needsModels}
                    onChange={() => toggleFeature(id)}
                  />
                </label>
              );
            })}
          </div>
        </fieldset>

        <details className="craft-mods">
          <summary>
            Mod compatibility <span>{mods.length} selected</span>
          </summary>
          <p>
            Choose the mods in your instance. The ZIP includes their
            resource-pack assets. Install the mods separately.
          </p>
          <label className="craft-search">
            Search {version.mods.length} integrations
            <input
              type="search"
              value={query}
              placeholder="Search by mod name"
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <div
            className="craft-mod-list"
            role="group"
            aria-label="Mod integrations"
          >
            {filtered.map((mod) => (
              <label key={mod.id}>
                <input
                  type="checkbox"
                  checked={mods.includes(mod.id)}
                  onChange={(e) =>
                    setMods(
                      e.target.checked
                        ? [...mods, mod.id]
                        : mods.filter((m) => m !== mod.id),
                    )
                  }
                />
                {mod.name}
                {required.includes(mod.id) && (
                  <small>Included as a dependency</small>
                )}
              </label>
            ))}
            {filtered.length === 0 && <p>No matching integrations.</p>}
          </div>
          {mods.length > 0 && (
            <button
              type="button"
              className="craft-clear"
              onClick={() => setMods([])}
            >
              Clear mod selections
            </button>
          )}
        </details>
      </div>

      <aside className="craft-output" aria-label="Download your selection">
        <div className="craft-output-band">
          <Image alt="" width="48" height="48" src="/prism/items/bundle.png" />
          <h3>Your download</h3>
        </div>
        <div className="craft-receipt" aria-live="polite" aria-atomic="true">
          <strong>Limitless Prism {version.id}</strong>
          <span>
            {preset.name}
            {customized ? " · Customized" : ""}
          </span>
          <ul>
            {features.length ? (
              version.features
                .filter((id) => features.includes(id))
                .map((id) => <li key={id}>{descriptions[id].name}</li>)
            ) : (
              <li>Core textures</li>
            )}
          </ul>
          <p>
            {mods.length
              ? mods.map((id) => nameMap.get(id)?.name).join(", ")
              : "Base pack only"}
          </p>
          {required.length > 0 && (
            <small>
              Required assets included for{" "}
              {required.map((id) => nameMap.get(id)?.name).join(", ")}.
            </small>
          )}
        </div>
        <a className="craft-download" download href={href("pack")}>
          Download custom ZIP <span aria-hidden="true">↓</span>
        </a>
        {mods.length > 0 && (
          <a className="craft-compat" download href={href("compat")}>
            Download compatibility ZIP only
          </a>
        )}
        <p className="craft-hint">
          {mods.length
            ? "The custom ZIP includes your selected mod assets. For a separate compatibility ZIP, load it above the matching main pack."
            : "Drop the finished ZIP into your Minecraft resourcepacks folder."}
        </p>
      </aside>
    </div>
  );
}

export function PackBuilder() {
  const [catalog, setCatalog] = useState<Catalog>();
  const [versionId, setVersion] = useState("3.0");
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const abort = new AbortController();
    async function load() {
      setFailed(false);
      try {
        const response = await fetch("/api/vault/catalog", {
          signal: abort.signal,
        });
        if (!response.ok) throw Error();
        const data: Catalog = await response.json();
        if (!abort.signal.aborted) setCatalog(data);
      } catch {
        if (!abort.signal.aborted) setFailed(true);
      }
    }
    void load();
    return () => abort.abort();
  }, [attempt]);
  const version = catalog?.versions.find((v) => v.id === versionId);
  return (
    <section
      className="craft-bench"
      id="builder"
      aria-labelledby="builder-title"
    >
      <div className="craft-heading">
        <div className="craft-title">
          <Image
            src="/prism/workbench/table.png"
            width="48"
            height="48"
            alt=""
          />
          <div>
            <h2 id="builder-title">Pack workbench</h2>
            <p>Choose what goes into your copy of Limitless Prism.</p>
          </div>
        </div>
        {catalog && (
          <label className="craft-version">
            Pack version
            <select
              value={versionId}
              onChange={(e) => setVersion(e.target.value)}
            >
              {catalog.versions.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.id} · {v.target}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {catalog && version ? (
        <Choices
          key={version.id}
          version={version}
          descriptions={catalog.features}
        />
      ) : (
        <div className="craft-loading">
          <p role="status">
            {failed
              ? "The workbench could not load. The original release is available below."
              : "Loading pack options…"}
          </p>
          {failed && (
            <button type="button" onClick={() => setAttempt(attempt + 1)}>
              Try again
            </button>
          )}
          <noscript>
            Enable JavaScript to customize a ZIP, or download the original
            release below.
          </noscript>
        </div>
      )}
    </section>
  );
}
