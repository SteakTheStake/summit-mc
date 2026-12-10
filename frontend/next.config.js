/** @type {import('next').NextConfig} */
module.exports = {
  output: "export",
  trailingSlash: true,
  // Public pack routes ship on Nginx. Account, payment and CMS endpoints need a server.
  pageExtensions: ["pack.tsx", "pack.jsx"],
  images: { unoptimized: true },
  typescript: { tsconfigPath: "tsconfig.pack.json" },
};
