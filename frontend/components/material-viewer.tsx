"use client";

import { useState } from "react";
import { Button } from "./button";

const blocks = [
  { id: "oak_planks", label: "Oak" },
  { id: "cobblestone", label: "Cobblestone" },
  { id: "cut_copper", label: "Cut copper" },
];
const channels = [
  {
    id: "",
    label: "Base color",
    note: "The colors and markings painted into the block.",
  },
  {
    id: "_n",
    label: "Normal",
    note: "Surface directions and ambient occlusion stored in the RGB channels.",
  },
  {
    id: "_s",
    label: "Specular",
    note: "Material data that controls properties such as smoothness and reflectivity.",
  },
];
export function MaterialViewer() {
  const [block, setBlock] = useState(blocks[0]);
  const [map, setMap] = useState(channels[0]);
  return (
    <div className="viewer">
      <div className="viewer-heading">
        <h3>Material viewer</h3>
        <small>64 × 64</small>
      </div>
      <div
        className="swatch"
        role="img"
        aria-label={block.label + " " + map.label + " texture"}
        style={{
          backgroundImage: "url(/prism/media/" + block.id + map.id + ".png)",
        }}
      />
      <fieldset>
        <legend>Block</legend>
        {blocks.map((b) => (
          <Button
            key={b.id}
            aria-pressed={b === block}
            onClick={() => setBlock(b)}
          >
            {b.label}
          </Button>
        ))}
      </fieldset>
      <fieldset>
        <legend>Map</legend>
        {channels.map((m) => (
          <Button key={m.id} aria-pressed={m === map} onClick={() => setMap(m)}>
            {m.label}
          </Button>
        ))}
      </fieldset>
      <p aria-live="polite">
        <strong>
          {block.label} · {map.label}.
        </strong>{" "}
        {map.note}
      </p>
    </div>
  );
}
