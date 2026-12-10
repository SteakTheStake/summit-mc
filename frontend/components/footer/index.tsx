import Link from "next/link";
import { MuteButton } from "./mute";

export const Footer = () => (
  <footer className="site-footer">
    <div>
      <Link href="/" className="footer-brand">
        SummitMC
      </Link>
      <p>
        SummitMC makes and owns Limitless Prism. Bonemeal, LLC owns SummitMC.
      </p>
      <small>
        Minecraft is a trademark of Mojang. An independent resource pack for
        Minecraft Java Edition.
      </small>
    </div>
    <div className="footer-actions">
      <a href="https://discord.gg/jfK8ZBZfWH">Community Discord ↗</a>
      <a href="https://bonemeal.io/">Bonemeal.io ↗</a>
      <MuteButton />
    </div>
  </footer>
);
