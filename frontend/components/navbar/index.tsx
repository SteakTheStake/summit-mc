import Image from "next/image";
import Link from "next/link";
import { NavLink } from "./client";
import { ThemeSwitch } from "./theme-switch";
import { sections } from "@/lib/prism";
import summit from "@/public/logo.png";

export const Navbar = () => (
  <header className="masthead">
    <div className="masthead-inner">
      <Link className="studio-lockup" href="/" aria-label="SummitMC home">
        <Image src={summit} alt="" width={42} height={42} />
        <span>SummitMC</span>
      </Link>
      <nav aria-label="Main navigation" aria-describedby="hotbar-help">
        {sections.map((link, i) => (
          <NavLink key={link.href} href={link.href}>
            <Image
              src={`/prism/items/${link.icon}.png`}
              alt=""
              width={28}
              height={28}
            />
            <span>{link.label}</span>
            <small aria-hidden="true">{i + 1}</small>
          </NavLink>
        ))}
      </nav>
      <span className="sr-only" id="hotbar-help">
        Use arrow keys between hotbar slots, or press a slot number while the
        navigation has focus.
      </span>
      <ThemeSwitch />
    </div>
  </header>
);
