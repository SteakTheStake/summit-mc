"use client";

import { useTheme } from "next-themes";
import { Button } from "../button";
import Image from "next/image";
import sun from "@/public/sun.png";
import moon from "@/public/moon.png";

export const ThemeSwitch = ({ className = "" }: { className?: string }) => {
  const { theme, setTheme } = useTheme();
  return (
    <Button
      className={"theme-switch " + className}
      aria-label="Switch light or dark theme"
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
    >
      <Image className="sun" src={sun} alt="" width={22} height={22} />
      <Image className="moon" src={moon} alt="" width={22} height={22} />
    </Button>
  );
};
