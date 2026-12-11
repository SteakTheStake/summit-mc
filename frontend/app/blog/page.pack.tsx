import type { Metadata } from "next";
import Image from "next/image";
import { LinkButton } from "@/components/button";
import { release } from "@/lib/prism";

export const metadata: Metadata = { title: "Pack journal" };

export default function Blog() {
  return (
    <main id="main" className="pack-main">
      <div className="page-head">
        <p className="kicker">SummitMC blog</p>
        <h1>Pack journal</h1>
        <p>Release notes from the Limitless Prism workbench.</p>
      </div>
      <article className="journal-entry">
        <Image
          src="/prism/media/village-night.webp"
          width={1920}
          height={1080}
          alt="Lantern light falls across the paths and timber houses of the SummitMC village."
        />
        <div>
          <time dateTime="2026-12-11" className="kicker">
            December 11, 2026
          </time>
          <h2>Eight seconds in the village</h2>
          <p>
            The homepage flight starts above the farm and settles beside the
            birch at the square. Switch to night during the shot to see the
            lantern posts pick out the same path through the village.
          </p>
          <p>
            We filmed both passes in Minecraft with Flashback. Photon lights the
            pack’s materials, and Voxy draws the distant terrain from the saved
            world. Both passes follow the same camera track.
          </p>
          <LinkButton href="/#village">Visit the village →</LinkButton>
        </div>
      </article>
      <article className="journal-entry">
        <Image
          src="/prism/media/armor.webp"
          width={800}
          height={450}
          alt="A lineup of Prism armor sets against a stone wall."
        />
        <div>
          <time dateTime="2026-12-09" className="kicker">
            December 9, 2026
          </time>
          <h2>Limitless Prism 3.0</h2>
          <p>
            The 3.0 release brings the 64× treatment to blocks, items, armor,
            particles and the interface. Timber grain, masonry joints and metal
            finishes keep each material recognizable under changing light.
          </p>
          <p>
            SummitMC is still refining textures and working through the mobs.
            The main pack follows vanilla mob shapes. Players who want animated
            models can layer a separate Fresh Animations pack underneath Prism.
          </p>
          <LinkButton href={release}>Release on Modrinth ↗</LinkButton>
        </div>
      </article>
    </main>
  );
}
