# SummitMC • Limitless Prism

[SummitMC.xyz](https://summitmc.xyz/) is the public site for Limitless Prism, SummitMC’s free 64× Minecraft Java resource pack. Bonemeal, LLC owns SummitMC.

## Frontend

The site uses the repository’s Next.js App Router in `frontend/app`, the bundled Minecraft typeface, shared navigation, textured buttons, theme switch, star field and click-sound preference. The homepage, Pack Vault, Summit F2 gallery, Journal and Pricing pages are public routes. Gallery captures live in `frontend/public/prism/media`.

Install dependencies with `npm --prefix frontend ci`. Run `npm --prefix frontend run dev` for development or `npm run build` at the root for a production build. Next generates the deployable site, including hydrated React components and independently accessible pages, in `frontend/out/`.

The public build selects `*.pack.tsx` route files. The repository also contains historical endpoints and components for Payload, accounts, user uploads and commerce. Those require backend services and are outside the public pack export.

## Production

Nginx serves the contents of `frontend/out/` at `/var/www/summitmc/current`. Deploy each tested export to a new directory under `/var/www/summitmc/releases/`, then switch the `current` symlink. Keep the previous release available for rollback. The virtual host in `deploy/summitmc.conf` preserves the server’s existing certificate lineage and ACME renewal path.

## Custom downloads

The Pack Vault fetches its release catalog from `/api/vault/catalog`. A normal browser download from `/api/vault/download` streams a single resource-pack ZIP with the selected assets, root Minecraft metadata and a `summitmc-vault.json` recipe. Presets and supported features belong to a release. A compatibility-only download layers above the matching main pack. The service copies compressed source entries and emits a ZIP64 directory for builds with at least 65,535 entries.

Use Python 3.11 or newer. Stage the main ZIPs from the [3.0 release](https://modrinth.com/resourcepack/limitless-designs/version/eQKVuLbs) and [2.2.6 release](https://modrinth.com/resourcepack/limitless-designs/version/jZmLJyAp) as `3.0.zip` and `2.2.6.zip`. The pack project's reviewed `Limitless-Prism-Mods-26.3` export supplies the compatibility catalog and per-mod archives. The scoped 3D Tools export supplies the item dispatches, models and material maps. Nine current Polytone colormap definitions in `vault/colormaps` replace their published 3.0 counterparts when those resources are selected.

```sh
python vault/prepare.py --releases /path/to/releases --mods /path/to/Limitless-Prism-Mods-26.3 --tools /path/to/Limitless-Prism-3D-Tools-64x.zip --out /path/to/vault-data
VAULT_DATA=/path/to/vault-data python vault/test_vault.py
python vault/server.py --data /path/to/vault-data
```

The preparer verifies both published SHA-512 digests and the reviewed SHA-256 hashes for the catalog, tools, mod assets and audio. Keep the staged directory immutable while the service is running. In production, install the Python service under `/opt/summitmc-vault/current`, set `VAULT_DATA` in `/etc/summitmc-vault.env` to the staged directory, and enable `deploy/summitmc-vault.service`. Nginx proxies the two Vault endpoints to loopback port 8898. For local frontend testing, serve the Next export and proxy `/api/vault/` to the same port.
