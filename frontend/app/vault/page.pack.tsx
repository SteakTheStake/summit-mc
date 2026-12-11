import "./builder.css";
import { PackBuilder } from "@/components/pack-builder";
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
          Build a free 64× pack for your Java world, or download the original
          release.
        </p>
      </div>
      <PackBuilder />
      <div className="vault-grid" id="installation">
        <aside className="release-card">
          <p className="kicker">Original release</p>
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
              Download your custom ZIP or the original release. In Minecraft,
              open <strong>Options → Resource Packs → Open Pack Folder</strong>.
              Put the ZIP in that folder, enable Limitless Prism in the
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
              open the original release’s options to adjust bushy leaves and 3D
              grass. In a custom ZIP, choose foliage on the workbench before
              downloading. Compatible texture loaders, including Fusion and
              Athena, connect supported neighboring tiles.
            </p>
          </details>
          <details>
            <summary>Equip 3D tools and optional animations</summary>
            <p>
              Select 3D tools on the 3.0 workbench to include them in one ZIP.
              The original release uses 2D tool sprites and accepts the separate
              3D Tools pack above it. For Fresh Animations, install ETF and EMF
              and place Fresh Animations below Limitless Prism. Vanilla models
              are the default.
            </p>
          </details>
        </section>
      </div>
    </main>
  );
}
