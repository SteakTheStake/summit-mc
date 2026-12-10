# SummitMC • Limitless Prism

[SummitMC.xyz](https://summitmc.xyz/) is the public site for Limitless Prism, SummitMC’s free 64× Minecraft Java resource pack. Bonemeal, LLC owns SummitMC.

## Frontend

The site uses the repository’s Next.js App Router in `frontend/app`, the bundled Minecraft typeface, shared navigation, textured buttons, theme switch, star field and click-sound preference. The homepage, Pack Vault, Summit F2 gallery, Journal and Pricing pages are public routes. Gallery captures and material-viewer samples live in `frontend/public/prism/media`.

Install dependencies with `npm --prefix frontend ci`. Run `npm --prefix frontend run dev` for development or `npm run build` at the root for a production build. Next generates the deployable site, including hydrated React components and independently accessible pages, in `frontend/out/`.

The public build selects `*.pack.tsx` route files. The repository also contains historical endpoints and components for Payload, accounts, user uploads and commerce. Those require backend services and are outside the public pack export.

## Production

Nginx serves the contents of `frontend/out/` at `/var/www/summitmc/current`. Deploy each tested export to a new directory under `/var/www/summitmc/releases/`, then switch the `current` symlink. Keep the previous release available for rollback. The virtual host in `deploy/summitmc.conf` preserves the server’s existing certificate lineage and ACME renewal path.
