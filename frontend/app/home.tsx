import Image from "next/image";
import Link from "next/link";
import { LinkButton } from "@/components/button";
import { VillageFilm } from "@/components/village-film";
import { release } from "@/lib/prism";

export function VillageHero() {
  return (
    <section id="village" className="village-hero" aria-labelledby="pack-title">
      <VillageFilm />
      <div className="hero-copy">
        <p className="kicker">SummitMC · Java resource pack</p>
        <h1 id="pack-title">
          Limitless <em>Prism</em>
        </h1>
        <p>
          Sunlight on cut stone. Lanterns over oak. A rustic 64× world for
          Minecraft Java, built to catch the light.
        </p>
        <div className="hero-actions">
          <LinkButton href={release} className="download-tile">
            Download the pack ↗
          </LinkButton>
          <Link href="/vault/">Installation guide →</Link>
        </div>
      </div>
    </section>
  );
}

const materials = [
  { file: "oak_planks", name: "Oak planks" },
  { file: "cobblestone", name: "Cobblestone" },
  { file: "copper_block", name: "Copper" },
];
export function MaterialSamples() {
  return (
    <ul className="material-samples" aria-label="Textures from the pack">
      {materials.map(({ file, name }) => (
        <li key={file}>
          <Image
            src={`/prism/items/${file}.png`}
            alt=""
            width={40}
            height={40}
          />
          <span>{name}</span>
        </li>
      ))}
    </ul>
  );
}
