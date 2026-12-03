# It's not the Salesforce you remember: CBS reintroduction microsite

A static site with no build step. It runs as-is on GitHub Pages, Project Multiplier or any static host.

## Pages
| File | What it is |
|---|---|
| `index.html` | Home: hero, intro film, then/now slider, flip cards, the five pillars, AIforce orbit, voice teaser, proof, missions, CTA |
| `missions.html` | All 9 missions with role filters and progress |
| `mission.html?id=<id>` | Mission player (`setup`, `agent`, `jobready`, `coworker`, `voice`, `anywhere`, `bridget`, `data`, `insights`) |
| `start.html` | 4-question assessment that builds a printable reintroduction plan |
| `platform.html` | Interactive platform layers plus a feature status table |
| `trust.html` | Trust explainer, with proof captured in the demo org |
| `whats-new.html` | Timeline plus a then-to-now glossary |
| `cbs.html` | Use cases and public customer stories by sub-vertical |

## Common edits
- **Booking link:** search for `mailto:?subject=` in the `.html` files and replace it with your Calendly or booking URL. (In the source project, change `BOOK_URL` in `pages/shell.py` and rebuild.)
- **Change a mission's copy:** edit `data/missions/<id>.json`. Each step has `title`, `body`, optional `why`, optional `type` (the text typed into the hotspot), and `hotspot` `{x,y,w,h}` in % of a 1440×900 screen.
- **Swap a screenshot:** replace `assets/missions/<id>/NN.webp` with a 1440×900 WebP. If the UI moved, adjust that step's hotspot.
- **Feature status:** status badges use `ga`, `beta`, `preview`, `pilot` and `soon`. Update them in the mission JSON (`result.need`) and in `platform.html` when something goes GA.
- **Remove the characters:** delete the Astro and Agentforce character `<img>` tags (search for `astro.png` and `agentforce_3d.png`).

## Film
`assets/film/intro_master.mp4` (about 2:26, captions in `intro_master.vtt`). A social-safe cut (about 42 s) is delivered separately.

## Sources and guardrails
- Claims come from public Salesforce announcements (as of Dec 2026) and carry a status label.
- Customer names are used only where Salesforce has published the story; logos are omitted pending approval.
- Demo screens are from a Salesforce demo org with fictional data.
- The voice (mission 5) and Bridget (mission 7) experiences are labelled interactive recreations.
