# firm-site (`firm.rohan.run.place`)

Public editorial website and interactive showcase for **`rohan.run.place`**.

## Live URLs
- Primary: `https://firm.rohan.run.place/`
- Alias: `https://studio.rohan.run.place/`
- Apex redirect (`micro-1` nginx + Certbot TLS): `https://rohan.run.place/` & `https://www.rohan.run.place/` → `301` → `https://firm.rohan.run.place/`

## Architecture
- **Runtime:** `homelab-firm-site.service` (`systemd`) serving `172.18.0.1:17180` behind `authelia-nginx` on `a1`.
- **Files:**
  - `index.html` — Semantic editorial layout (hero stage, ticker, manifesto, asymmetric bento grid, interactive 3-node cluster topology, ruled directory, panoramic frieze, colophon).
  - `styles.css` — Lithic/engraved design system (`Grenze Gotisch`, `Geologica`, `Martian Mono`), 4 live Edition palettes (`obsidian`, `forest`, `slate`, `midnight`), chamfered `--burin` plaques, glassmorphic overlays.
  - `engraving.js` — Live Retina Canvas2D copperplate observatory & panoramic engraving/oil-study frieze.
  - `app.js` — Reticle callouts, AI Gateway tier explorer, topology dossier, hover oil-lens, clipboard deck, live `/api/status` polling.
  - `server.py` — Zero-dependency static server + safe `/health` and `/api/status` probes (`ai-gateway`, `paperclip`, `agy-bridge`, container count).
  - `favicon.*`, `apple-touch-icon.png`, `icon-512.png`, `site.webmanifest` — Lithic octagonal brand mark suite.

## Operations
```bash
sudo systemctl status homelab-firm-site.service
curl -fsS https://firm.rohan.run.place/health
curl -fsS https://firm.rohan.run.place/api/status
```
