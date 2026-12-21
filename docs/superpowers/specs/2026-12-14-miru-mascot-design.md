# Miru mascot on the landing page — design

Date: 2026-12-14 · Size: small change ×2 (two branches)

## Intent

Put Miru (the Miruway mascot, chibi style) on the landing page. The owner wants both roles,
on separate branches so each can be judged alone:

- **Branch A — friendly presence.** Miru shows up around the page without taking over.
  Ship A1 and A2 together; remove whichever feels cluttered after seeing it live.
- **Branch B — brand face.** Miru is the hero's visual: a live, moving character.

Success: the page feels friendlier and more ownable, and nothing it already does gets worse
(readability, load time, mobile layout).

Anti-goals: Miru covering content or CTAs, a heavy first load, motion that ignores
`prefers-reduced-motion`.

## Constraints

- Base branch: `refactor/services-concrete-demos` (Services work, PR #10, not merged yet).
- Stack already in the repo: Next.js App Router, Tailwind, framer-motion, gsap. No new dependency.
- Source art: `D:\git\Miruway\mascot\gen-2026-12\chibi\cut\` — 2048² PNGs (~16 MB total).
  Everything shipped is cropped and converted to webp in `public/miru/`.
- Site copy is English, so speech-bubble lines are English.

## Approaches considered

| | Option | Trade-off | Picked |
|---|---|---|---|
| A1 | Fixed corner companion, expression follows the section | Always present; can cover content on small screens | ✅ |
| A2 | Cameos peeking from section edges | Never covers content; only seen while scrolling past | ✅ |
| B1 | Live canvas rig in the hero (port of `demo.html`) | Most alive; heaviest assets (~300–500 KB) | ✅ |
| B2 | Static full-body image + parallax | Light, but lifeless | ✗ |

## Branch A — `feat/miru-companion`

**A1 corner companion** (`components/redesign/miru-companion.tsx`, mounted in `app/page.tsx`)
- Fixed bottom-right, chibi bust ~120 px (desktop) / ~76 px (mobile).
- Appears once the hero has scrolled out of view (so it never doubles up with Branch B).
- Expression per section, via IntersectionObserver: about → happy, work → thumbs-up,
  others → wave. Crossfade + small bounce on change.
- Hidden while an A2 cameo is on screen, so there is only one Miru in view at a time.
- Click → speech bubble with a short line for the current section (e.g. contact:
  "Got a project? Let's talk."). A small × hides it for the session (`sessionStorage`).

**A2 cameos** (one small component reused in each section)
- Services heading: thinking pose peeking from the right of the title.
- Open Source: sit-with-laptop pose sitting on the top edge of the repo grid.
- Contact: point pose beside the form, pointing at it.
- Slide/fade in when the section enters the viewport; `aria-hidden`, decorative only.

## Branch B — `feat/miru-hero`

**B1 hero rig** (`components/redesign/miru-rig.tsx`, placed in `hero.tsx`)
- Right side of the hero on md+; smaller, below the text on mobile.
- Canvas port of the demo rig: torso, head (eyes blink), two arms with elbows, two legs,
  smooth mesh bend at the joints.
- Behaviour: waves once on load, then idles (breathing, blinking); head tilts toward the
  cursor (±6°); click → celebrate. Reduced motion → still pose, blink only.
- Assets: every rig piece cropped to the same figure box and downscaled (~1024 px) to webp;
  pivots and limb axes recomputed for the crop by the export script.

## Shared

- Export script `D:\git\Miruway\mascot\tools\export_web.py`: crops, resizes, writes webp to
  `public/miru/`, prints pivots for the crop. Asserts output sizes stay under budget.
- No new art is needed; poses and expressions already exist. Generating more is allowed if a
  placement needs it.

## Left to the builder

Exact offsets and sizes per breakpoint, bubble copy wording, animation timings — tuned by
looking at the rendered page.
