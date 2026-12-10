"use client";

import Image from "next/image";
import { useState } from "react";
import { Button, LinkButton } from "@/components/button";
import { captures } from "@/lib/prism";

const landscapes = captures.slice(0, 3);
export function Landscapes() {
  const [index, setIndex] = useState(0);
  const shot = landscapes[index];
  const move = (step: number) =>
    setIndex(
      (current) => (current + step + landscapes.length) % landscapes.length,
    );
  return (
    <section className="feature-lead" aria-label="Landscape slideshow">
      <Image
        src={"/prism/media/" + shot.file + ".webp"}
        alt={shot.caption}
        fill
        priority
        sizes="100vw"
      />
      <div>
        <p className="kicker">Screenshot gallery</p>
        <h1>Summit F2</h1>
        <p>
          A walk through Limitless Prism, one in-game capture at a time. Look
          for bark in the shade, stone at the edge of the snow, and copper in
          direct light.
        </p>
        <LinkButton href="/f2/gallery/" className="download-tile">
          View the gallery →
        </LinkButton>
        <div className="landscape-controls">
          <Button aria-label="Previous landscape" onClick={() => move(-1)}>
            ←
          </Button>
          <span aria-live="polite">
            {index + 1} / {landscapes.length} · {shot.name}
          </span>
          <Button aria-label="Next landscape" onClick={() => move(1)}>
            →
          </Button>
        </div>
      </div>
    </section>
  );
}
