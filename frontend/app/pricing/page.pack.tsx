import { LinkButton } from "@/components/button";

export const metadata = { title: "Free 64× edition" };

export default function Pricing() {
  return (
    <main id="main" className="pack-main">
      <div className="page-head">
        <p className="kicker">Pack editions</p>
        <h1>Prism 64× is free.</h1>
        <p>The Pack Vault has the public release and its installation guide.</p>
        <LinkButton href="/vault/">Open the Pack Vault →</LinkButton>
      </div>
    </main>
  );
}
