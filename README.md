# achux.xyz

Personal portfolio of **Achraf Ouazzani Chahidi (`ACHUX21` / Bugcrowd `ACH21`)**, built with Astro and deployed via GitHub Pages.

## Highlights (Wired Twilight Violet Redesign)

- **Wired Twilight Violet Aesthetic**: Obsidian-plum (`#0c0a12`), wisteria-lavender (`#c8a2ff`), porcelain ink (`#f4f0f9`), custom twilight-violet Dalian dusk photography (`public/images/plate-dalian.webp`), persistent **Dusk ↔ Archival Lilac Paper** light mode, and optional **CRT scanlines** toggle.
- **Live Catenary Wire Canvas & Telemetry Topbar (`00 / wired`)**: Animated overhead power-line signal pulses (`src/scripts/canvas.js`), kinetic role decode, live UTC+8 clock, scroll progress hairline, and clickable **Live HTTP Response Headers** inspector.
- **Dual-Timezone Dossier (`01 / whoami`)**: Synchronized Dalian (`UTC+8`) and Casablanca (`UTC+1`) clocks, copyable INE `eJPTv2` ID (`89951440`), and attack-surface trace links.
- **Interactive Prize Meter & Record (`02 / record`)**: Proportional `80,000 DH` podium prize bar synced with filterable placements (`All`, `1st Place`, `2025`, `2024`).
- **Coordinated Disclosures (`03 / bugs`)**: Consolidated disclosure cards (`Viator` High `$2,150 USD`, undisclosed Moroccan P4 `$150 USD`) with proportional bounty bar.
- **NoeSIS Flagship & Interactive `packguard` Lab (`04 / work`)**: Highlights **NoeSIS** (*"Guide, not solve."*) with an interactive 4-agent architecture explorer (`Main`, `Mentor`, `Examiner`, `Archivist`) alongside the `packguard` 3-stage offline pipeline simulator and project filters (`All`, `Security Tools`, `Platforms`).
- **Writeups Request / Response Replay & Kill-Chain (`05 / writeups`)**: Switch between **HTTP**, canonical **HEX + ASCII**, and **cURL**; toggle vector highlighting; copy tab-accurate payloads; click **`▶ Replay`** for simulated responses; and step through each 3-stage walkthrough.
- **Validated Contact Composer & Expandable Wire CLI (`06 / contact`, `/`, `Ctrl/Cmd+K`)**: Topic chips, inline validation, formatted clipboard copy + `mailto:`, and expandable terminal (`noesis`, `scan`, `replay`, `ping dalian`, `cert`, `crt on|off`, `glitch`, `theme dusk|paper`, history, and `Tab` completion).

## Develop

```bash
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # static output → dist/
pnpm preview
```

## Structure

- `src/layouts/Base.astro` — document metadata, Open Graph, fonts, theme/CRT bootstrap.
- `src/pages/index.astro`, `src/pages/404.astro` — main single-page dossier and protocol 404 page.
- `src/styles/{tokens,base,layout,components,global}.css` — modular design tokens and component styles.
- `src/scripts/{data,canvas,cli,app}.js` — client-side interactivity, canvas engine, and Wire CLI.
- `public/images/plate-dalian.{webp,jpg}`, `public/og.png`, `public/favicon.svg` — visual assets.
- `public/.well-known/security.txt`, `public/.nojekyll`, `public/CNAME`, `public/deepbughunter/` — preserved site infrastructure.

Public email is `21@achux.xyz`.
