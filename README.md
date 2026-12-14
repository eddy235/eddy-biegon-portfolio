# Eddy Biegon — Portfolio Website

A full-stack personal portfolio built with **FastAPI, HTML, CSS, JavaScript and SQLite**, featuring the v6 blue/black/red interface, responsive pages, dynamic public content, GitHub activity feed, project filters and quick views, theme switching, and the interactive **Iron Protocol** 3D action game (with the complete 2D edition available).

**Live portfolio:** https://eddy-biegon-portfolio.onrender.com/  
**Featured projects:** [NexusDesk](https://nexusdesk-demo.onrender.com/demo/) · [SecureScan](https://securescan-demo.onrender.com/) · [Maison Sanaa](https://maison-sanaa-demo.onrender.com/)

## About this repository

This is the **dedicated source repository** for the portfolio website, migrated from `eddy235/NexusDesk` branch `portfolio/v6-render-hosted` (formerly `portfolio-site/`). NexusDesk itself remains in its own repository. The portfolio source is now in this repository's **root**, with a clean application entry point `app.py`, assets, tests, and deployment configuration.

As of initial import, the public Render URL remains online. **Render may still reference the former NexusDesk repository until the existing Render service's source is changed manually.** See [MIGRATION.md](MIGRATION.md) for cutover and rollback instructions.

## Highlights

- A compact homepage plus projects, experience, about, certifications, Cyber Lab, contact and a dedicated game page.
- Featured NexusDesk and SecureScan project cards, with live demos and GitHub links.
- GitHub activity integration, project search/filtering and quick views.
- Cyber Lab gallery and Iron Protocol at `/game.html`, reached from the red pulsing navigation button.
- Theme switching and mobile-responsive visual design.
- A local, editable CMS supporting projects, certifications and Cyber Lab records.
- Automated regression checks and a read-only public deployment mode.

## Run locally

Requires Python 3.11+.

```bash
python -m pip install -r requirements.txt
uvicorn app:app --reload
```

Visit http://127.0.0.1:8000/. On a **private local installation only**, visit `/admin` to set up CMS login. Local SQLite database (`portfolio.db`) is automatically created. **Never expose first-run admin setup publicly.**

## Run automated tests

```bash
python -m pip install -r requirements.txt httpx
python -m unittest discover -s tests -v
```

## Public deployment on Render

Render runs the portfolio as a **Python web service**, not a static site. Existing hosted configuration:

| Setting | Value |
|---|---|
| Source repository | `eddy235/eddy-biegon-portfolio` (configure on the **existing Render service**) |
| Branch | `main` |
| Root directory | repository root |
| Build | `pip install -r requirements.txt` |
| Start | `uvicorn app:app --host 0.0.0.0 --port $PORT` |
| Health endpoint | `/health` |
| `PORTFOLIO_PUBLIC_READONLY` | `1` |
| `COOKIE_SECURE` | `1` |
| `SECRET_KEY` | a generated secret, never commit |
| Auto deploy | recommended |

In public read-only mode, CMS admin and write endpoints are disabled. Dynamic public data is seeded from bundled fictional and portfolio project information; ephemeral SQLite storage on Render's free tier must **not** be relied on for private data or editable CMS records.

**Verify after cutover:**

```bash
python scripts/verify_live.py https://eddy-biegon-portfolio.onrender.com
```

The verification checks pages, assets, public project records, health, and admin isolation. It is not a security penetration test.

## Repository files

- `app.py`: FastAPI routes, CMS and public-mode protections
- `index.html`, `projects.html`, other `*.html`: pages
- `styles.css`, `script.js`, `admin.css`, `admin.js`: interface and interactions
- `tests/`: regression tests
- `scripts/verify_live.py`: live site read-only smoke checks
- `render.yaml`, `Dockerfile`: hosting configuration
- `EDDY_BIEGON_CV.docx`: public CV download
- `MIGRATION.md`: existing Render URL preservation and rollback

## Privacy and security

Do not commit `.env`, `portfolio.db`, passwords, or operational data. The public hosted CMS is intentionally **read-only** to prevent account takeover via first-run setup and to avoid persistence risks. The public CV is purposefully downloadable. This is a portfolio application, not a production-hardened multi-user CMS.


## November 2026 usability update
The homepage is a compact introduction with two selected project links, projects/contact buttons and CV access. Detailed capabilities and the GitHub feed remain on About. At the tested desktop viewport, the full homepage fits without vertical scrolling; narrow layouts use responsive cards and a collapsible navigation menu.
Iron Protocol is on `/game.html`; `/game` and the legacy `/packet-defender` path redirect there. The red navigation button pulses gently and stops animating when reduced motion is requested.
Contact inputs have visible labels, and the optional email is included in the WhatsApp message draft.


## Services and pricing
`/services.html` (also `/services`) lists business websites from KSh 35,000, internal business tools from KSh 80,000 and Python application support from KSh 25,000. Optional website maintenance is KSh 36,000 per year (12 × the previous KSh 3,000 monthly fee); maintenance tasks retain their existing monthly cadence. USD figures are indicative conversions using the CBK rate of KSh 129.96/USD dated 10 November 2026; update the page's figures and dated source note together when repricing. Package links select the relevant enquiry on Contact, using a fixed list of service identifiers. No enquiry is submitted until the visitor continues on WhatsApp and sends it there.


## Maison Sanaa hospitality suite

The [Maison Sanaa demo](https://maison-sanaa-demo.onrender.com/) is a fictional boutique hotel site, installable mobile restaurant ordering PWA and password-protected staff inventory dashboard. Source and setup: [`hospitality/`](hospitality/README.md). It runs as a separate Render web service from this monorepo. Data on the free demo service is ephemeral.


## Tulia Care clinic digital check-in

[Tulia Care](https://tulia-care-demo-s4hp.onrender.com) is a fictional clinic portal with mobile registration, pre-check-in, on-site arrival confirmation, private virtual queue tickets, live queue positions and a password-protected reception dashboard to call the next visitor. Source, setup, tests and security limitations: [`clinic/`](clinic/README.md). It is live on a separate free Render service at [https://tulia-care-demo-s4hp.onrender.com](https://tulia-care-demo-s4hp.onrender.com), with its own patient and staff pages. **Demo aliases only — never enter real patient or medical information.**


## Iron Protocol story campaign
The portfolio game is an original five-mission 2D action campaign: Blackout District, The Freight Line, Glass Foundry, Skyline Uplink and The Warden Core. Mara Voss is a fast scout with a burst carbine; Atlas/AX-7 is a slower, tougher defector unit with a plasma repeater. Radio guide Nia Vale connects the mission briefings and ending. Each character has its own portrait, detailed sprite silhouette and weapon behaviour. All character art, environments, particles and optional audio are drawn or synthesised by local code; no franchise images, sprites or music are used.

Mission objectives include disabling devices, rescuing engineers, collecting elevated data keys, avoiding cycling heat vents and defeating three distinct bosses. Complete objectives before reaching extraction. Between-mission checkpoints, unlocked mission replay and campaign scores stay in localStorage; no personal data is collected. Restart preserves points from earlier missions. The original one-mission best score is kept under its separate key.

Controls: A/D or arrows move, W/Up/Space jumps, J/K fires with forward auto-aim, Shift dashes and P/Escape pauses. Mouse aim, held fire and touch buttons remain. Recruit reduces incoming damage. Audio starts off, reduced motion disables rain/shake, and switching tabs pauses play.

Modules: `game-levels.js` owns authored campaign data and checkpoint validation, `game-engine.js` owns simulation, `game-art.js` owns original sprite/scenery rendering, and `game.js` owns input, story panels and saved progress. Run `node --test tests/game-engine.test.mjs` (Node 22+) and `python3 -m unittest discover -s tests -v`.


## Iron Protocol 3D
The default `/game.html` edition is a third-person WebGL 2 game, with real movement in depth, perspective camera, articulated 3D characters, directional shadows, projectile collisions in three dimensions, cover, service platforms and a mission radar. All five story missions, two operatives, engineer rescues, data collection and three bosses remain. A lighter perspective renderer draws the same 3D geometry with Canvas when WebGL is unavailable; it keeps the same movement, combat and campaign. The complete original 2D campaign is at `/game-2d.html` for visitors whose devices cannot run the 3D edition. Graphics are original models assembled in code, not imported franchise assets.

**Controls:** W/A/S/D or arrows move relative to the camera; Space jumps; J/K or the Fire button auto-aims; hold the left mouse button for manual aim; Shift dashes; Q/E or right-drag orbits the view; C or Reset view faces the route again; P/Escape pauses. Four direction buttons, Jump, Dash and Fire support touch input. The radar and distance marker guide objectives. Audio starts off and switching tabs pauses play. The 3D edition saves checkpoints, unlocked missions and best scores under separate localStorage keys, preserving the 2D campaign's saved progress.

`game3d-engine.js` is the deterministic X/Y/Z simulation; `game3d-renderer.js` draws the world and animated models, with `game3d-software.js` as its Canvas perspective fallback; `game3d.js` owns input, story UI and checkpoints. Both editions share `game-levels.js`. The locally bundled `game-three.js` is Three.js 0.180.0 (MIT; `game-three.LICENSE.txt`), so the game makes no runtime CDN requests and needs no JavaScript build step to host. Use the same FastAPI/Render start commands above; new game routes and assets are explicitly served by `app.py`.

Run `node --test tests/game-engine.test.mjs tests/game3d-engine.test.mjs` and `python3 -m unittest discover -s tests -v`. The 3D tests cover movement in depth, camera-relative controls, raised-platform jumping, cover and swept projectile collisions, objective gating and both heroes clearing all five missions using normal input.


### Ink + Steel graphics edition
The 3D edition uses an original illustrated art direction: painted surface textures, ink contours, stepped lighting, warmer environment palettes, articulated character equipment, weapon recoil and muzzle flashes, floating damage numbers and a closer shoulder camera. Both operatives, mission objectives, level progression, checkpoints and the sticky portfolio navigation are preserved. The 2D edition keeps its existing artwork.

Detailed/Light graphics can be changed in the HUD and persist on this device. Accelerated rendering uses Three.js MeshToonMaterial and the bundled Three.js OutlineEffect (MIT, covered by game-three.LICENSE.txt). Canvas fallback renders the same geometry with perspective-correct texture sampling, a depth buffer, stepped light and visible-surface contours. Light limits resolution and distant detail for less powerful devices; Detailed increases resolution and enables hardware shadows when WebGL is available. No runtime CDN or art downloads are needed.

`game3d-style.js` owns original procedural materials, models and scenery. `game3d-outline.js` is the bundled Three.js effect. Rendering checks: `node --test tests/game3d-rendering.test.mjs`; campaign checks remain in the two engine test files. Versioned game asset URLs refresh the illustration update for returning visitors.


## Jowa Water client website
[Jowa Water Ltd](https://jowawater.co.ke/) appears in the Web projects with HTML, CSS, JavaScript, PHP, responsive design and accessibility tags. Its card uses a locally served screenshot of the actual homepage and links to the live website. The listing includes service and coverage pages, bilingual support, enquiry features, accessibility tools and WhatsApp contact.
