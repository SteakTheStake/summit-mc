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
      <nav aria-label="Main navigation">
        {sections.map((link) => (
          <NavLink key={link.href} href={link.href}>
            {link.label}
          </NavLink>
        ))}
      </nav>
      <ThemeSwitch />
    </div>
  </header>
);
