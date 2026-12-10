import type { Metadata } from "next";
import { Landscapes } from "@/components/screenshot/landscapes";

export const metadata: Metadata = { title: "Summit F2 • In-game captures" };

export default function F2Page() {
  return (
    <main id="main" className="pack-main">
      <Landscapes />
    </main>
  );
}
