import type { Metadata } from "next";
import { LinkButton } from "@/components/button";
import { project, release } from "@/lib/prism";

export const metadata: Metadata = { title: "Pack Vault • Downloads and setup" };

export default function Vault() {
  return (
    <main id="main" className="pack-main">
      <div className="page-head">
        <p className="kicker">SummitMC downloads</p>
        <h1>Pack Vault</h1>
        <p>
          Get the free 64× edition and set up Limitless Prism in your Java
          world.
        </p>
      </div>
      <div className="vault-grid">
        <aside className="release-card">
          <p className="kicker">Current release</p>
          <h2>Limitless Prism 3.0</h2>
          <dl>
            <div>
              <dt>Resolution</dt>
              <dd>64×</dd>
            </div>
            <div>
              <dt>Build target</dt>
              <dd>Java 26.3</dd>
            </div>
            <div>
              <dt>Materials</dt>
              <dd>LabPBR</dd>
            </div>
            <div>
              <dt>Pack ZIP</dt>
              <dd>~499 MiB</dd>
            </div>
          </dl>
          <LinkButton href={release} className="download-tile">
            Download on Modrinth ↗
          </LinkButton>
          <a href={project + "/versions"}>Browse other versions ↗</a>
        </aside>
        <section className="guide" aria-label="Installation and compatibility">
          <h2>Installation guide</h2>
          <details open>
            <summary>Install the main pack</summary>
            <p>
              Download the 3.0 ZIP. In Minecraft, open{" "}
              <strong>Options → Resource Packs → Open Pack Folder</strong>. Put
              the ZIP in that folder, enable Limitless Prism in the
              resource-pack list, and select <strong>Done</strong>.
            </p>
          </details>
          <details>
            <summary>Match the village film</summary>
            <p>
              The village was filmed with Iris, Photon and Voxy. Select Photon
              in the shader menu and enable its normal and specular mapping
              options. Enable Voxy terrain rendering and chunk ingestion so the
              distant landscape fills in as you explore.
            </p>
          </details>
          <details>
            <summary>Turn on shader materials</summary>
            <p>
              For shader lighting, use Iris with a LabPBR-compatible shader such
              as Photon. Enable normal and specular maps in the shader settings.
              Enable parallax occlusion mapping to see depth in supported block
              surfaces.
            </p>
          </details>
          <details>
            <summary>Adjust foliage and connected textures</summary>
            <p>
              With Respackopts and Mod Menu installed in your Fabric instance,
              open the pack options to adjust bushy leaves and 3D grass.
              Compatible texture loaders, including Fusion and Athena, connect
              supported neighboring tiles.
            </p>
          </details>
          <details>
            <summary>Equip 3D tools and optional animations</summary>
            <p>
              The main pack uses 2D tool sprites. Place the optional 3D Tools
              pack above the main pack and the mod compatibility pack. For Fresh
              Animations, install ETF and EMF and place Fresh Animations below
              Limitless Prism. Vanilla models are the default.
            </p>
          </details>
        </section>
      </div>
    </main>
  );
}
