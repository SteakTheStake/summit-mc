import type { Metadata } from "next";
import Image from "next/image";
import { captures } from "@/lib/prism";

export const metadata: Metadata = { title: "F2 Gallery" };

export default function GalleryPage() {
  return (
    <main id="main" className="pack-main">
      <div className="page-head">
        <p className="kicker">Summit F2</p>
        <h1>In-game gallery</h1>
        <p>
          {captures.length} views from the pack. Open a capture to inspect it at
          full size.
        </p>
      </div>
      <div className="gallery-grid">
        {captures.map((shot) => (
          <figure id={shot.file} key={shot.file} className="gallery-card">
            <a
              href={"/prism/media/" + shot.file + ".webp"}
              aria-label={"Open " + shot.name + " at full size"}
            >
              <Image
                src={"/prism/media/" + shot.file + ".webp"}
                alt={shot.caption}
                width={640}
                height={360}
              />
            </a>
            <figcaption>
              <h2>{shot.name}</h2>
              <p>{shot.caption}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </main>
  );
}
