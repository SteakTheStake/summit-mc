# SummitMC • Limitless Prism

The public site at [SummitMC.xyz](https://summitmc.xyz/) presents Limitless Prism, the 64× Minecraft Java resource pack made and owned by SummitMC. Bonemeal, LLC owns SummitMC.

The public frontend lives in `frontend/public/prism/`. Its landscape gallery uses SummitMC's in-game captures. The material viewer displays RGB previews of the pack's actual block textures and LabPBR maps. Downloads point to the published Modrinth release.

Run `npm run build` at the repository root with Node 18 or newer, then serve `dist/` as the web root. The public build only uses Node's standard library. Build into a clean output directory for each release. The production Nginx virtual host is in `deploy/summitmc.conf` and reads the versioned release selected by `/var/www/summitmc/current`. Retain the existing ACME challenge path and certificate lineage on this server for renewal.

The existing Next.js application also routes its homepage to the public frontend. Its other routes and the Payload CMS remain in their original directories.
