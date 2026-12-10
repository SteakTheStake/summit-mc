import Image from "next/image";
import Link from "next/link";
import { HeroImage } from "./home";
import { MaterialViewer } from "@/components/material-viewer";
import { captures } from "@/lib/prism";

export default function Home() {
  return (
    <main id="main" className="pack-main">
      <HeroImage />
      <section id="gallery" className="shelf">
        <div className="shelf-title">
          <div>
            <p className="kicker">Summit F2</p>
            <h2>From the world</h2>
          </div>
          <Link href="/f2/">All captures →</Link>
        </div>
        <div className="photo-strip">
          {[captures[0], captures[4], captures[5]].map((shot) => (
            <Link
              className="photo-tile"
              href={"/f2/gallery/#" + shot.file}
              key={shot.file}
            >
              <Image
                src={"/prism/media/" + shot.file + ".webp"}
                width={560}
                height={292}
                alt={shot.caption}
              />
              <span>
                {shot.name} <b aria-hidden="true">↗</b>
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="workshop" id="materials">
        <div>
          <p className="kicker">Material workshop</p>
          <h2>Under the light</h2>
          <p>
            Run a light across an oak board and its grain starts to show. Prism
            pairs each color texture with LabPBR maps that describe the surface
            relief and how the material reflects light.
          </p>
          <p>
            Blocks can use height for parallax occlusion mapping. Items keep
            their height flat and use sculpted normals to carry detail within
            their silhouettes.
          </p>
          <aside className="tool-credit">
            <Image
              src="/prism/media/bonemeal.png"
              width={38}
              height={38}
              alt=""
            />
            <div>
              <strong>Made with Bonemeal</strong>
              <p>
                SummitMC used Bonemeal to manage texture families and develop
                Prism’s PBR materials. In Greenhouse, an artist can inspect the
                matching color, normal and specular maps together and preview
                changes to relief and shine.
              </p>
              <a href="https://bonemeal.io/">Explore Bonemeal.io ↗</a>
            </div>
          </aside>
        </div>
        <MaterialViewer />
      </section>
      <section id="setup" className="trail">
        <div>
          <p className="kicker">Pack Vault</p>
          <h2>Set up your world</h2>
          <p>
            Install the 64× pack, enable shader materials and choose your
            add-ons.
          </p>
        </div>
        <Link href="/vault/">Installation guide →</Link>
      </section>
    </main>
  );
}
