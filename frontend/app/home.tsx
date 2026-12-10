import Image from "next/image";
import { LinkButton } from "@/components/button";
import { release } from "@/lib/prism";

export const HeroImage = () => (
  <section className="launch-panel" aria-label="Limitless Prism release">
    <div className="cover">
      <Image
        src="/prism/media/social.jpg"
        alt=""
        fill
        priority
        sizes="(max-width: 760px) 100vw, 680px"
      />
      <h1 className="sr-only">Limitless Prism</h1>
    </div>
    <div className="launch-menu">
      <p className="kicker">SummitMC resource pack</p>
      <h2>
        Play Prism <em>3.0</em>
      </h2>
      <p>
        Rustic builds, weathered armor and forests full of texture. Explore
        SummitMC’s free 64× pack for Minecraft Java.
      </p>
      <LinkButton href={release} className="download-tile">
        Download on Modrinth ↗
      </LinkButton>
      <div className="menu-grid">
        <LinkButton href="/vault/">Pack Vault</LinkButton>
        <LinkButton href="/f2/">F2 Gallery</LinkButton>
      </div>
      <span className="version-line">
        Java 26.3 <b>·</b> Fabric <b>·</b> LabPBR
      </span>
    </div>
  </section>
);
