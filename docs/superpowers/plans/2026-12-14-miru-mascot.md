# Miru Mascot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put the chibi Miru mascot on the landing page in two separately reviewable branches: A (corner companion + section cameos) and B (live canvas rig in the hero).

**Architecture:** A Python export script turns the 2048² source PNGs into small webp files under `public/miru/`. Branch A is plain React + framer-motion over those images, with a tiny module-level store so cameos and the companion never show at once. Branch B ports the `demo.html` canvas mesh-skinning rig into a React component.

**Tech Stack:** Next.js App Router, React, TypeScript, Tailwind, framer-motion (already installed). Python 3 + Pillow + numpy for the export. No new npm dependency.

**Spec:** `docs/superpowers/specs/2026-12-14-miru-mascot-design.md`

## Global Constraints

- Base branch for both: `refactor/services-concrete-demos`. Branch A = `feat/miru-companion`, Branch B = `feat/miru-hero`.
- No new npm dependency. Site copy is English.
- Source art: `D:\git\Miruway\mascot\gen-2026-12\chibi\cut\`; output: `public/miru/` as webp.
- Every animation respects `prefers-reduced-motion` (framer `useReducedMotion`).
- Mascot images are decorative: `alt=""` + `aria-hidden`, except the companion button, which gets an accessible name.
- Commits: plain dev messages, no AI/Claude mentions. Do not push without asking the owner.
- Run Python as `py -3` with `PYTHONUTF8=1`.

## Review Focus

1. Mobile (375 px): the companion must not cover the contact form's submit button or the navbar — expect it smaller and offset, and hidden while the on-screen keyboard is likely open (any input focused).
2. Reduced motion on: no bounce, no idle loops; images still appear.
3. Dismissed companion stays hidden on reload within the session, returns in a new session.
4. Rig images load slowly or fail: the hero text renders normally and the canvas draws nothing rather than throwing.
5. Window resize / DPR change: the rig canvas stays sharp and aligned with the head layer.

---

## Branch A — `feat/miru-companion`

### Task 1: Branch + web asset export

**Files:**
- Create: `D:\git\Miruway\mascot\tools\export_web.py`
- Create: `public/miru/*.webp` (generated)
- Add: `docs/superpowers/specs/2026-12-14-miru-mascot-design.md`, this plan

**Interfaces:**
- Produces: `public/miru/bust-wave.webp`, `bust-thumbs.webp`, `bust-happy.webp` (bust crops, 320 px tall), `pose-thinking.webp`, `pose-laptop.webp`, `pose-point.webp` (full figure, 420 px tall). Each file's pixel size is printed so components can set `width`/`height`.

- [ ] **Step 1:** `git switch refactor/services-concrete-demos && git switch -c feat/miru-companion`; commit spec + plan (`docs: add Miru mascot design and plan`).
- [ ] **Step 2:** Write `export_web.py src out --height H [--bust]`: crop to the alpha bbox (bust = top 58% of the bbox), resize to height H with LANCZOS, save webp quality 82 with alpha. End with asserts: each output ≤ 60 KB, and the bbox crop is non-empty.
- [ ] **Step 3:** Run it for the 6 assets (sources: `pose/01-wave`, `pose/02-thumbsup`, `expr/happy` as busts; `pose/04-thinking`, `pose/09-sit-laptop`, `pose/03-point` as full). Expected: 6 files, total < 300 KB, script prints sizes, no assertion error.
- [ ] **Step 4:** Commit `feat: add Miru web assets`.

### Task 2: Cameos (A2)

**Files:**
- Create: `lib/miru-presence.ts`, `components/redesign/miru-cameo.tsx`
- Modify: `components/redesign/services.tsx` (h2 block ~L267), `open-source.tsx` (repo grid ~L161), `contact.tsx` (form column ~L52)

**Interfaces:**
- Produces: `setCameoVisible(id: string, visible: boolean): void`, `useCameoActive(): boolean` (true while any cameo is in view; built on `useSyncExternalStore`).
- Produces: `<MiruCameo id src width height className />` — absolutely positioned by the caller's `className`; fades/slides in when ≥ 40% in view (`useInView`), reports visibility via `setCameoVisible`.

- [ ] **Step 1:** Implement the store + component.
- [ ] **Step 2:** Place cameos: Services — thinking pose to the right of the h2 (md+ only, `hidden md:block`); Open Source — laptop pose sitting on the top edge of the repo grid, right side; Contact — point pose beside the form, left of it on md+, above it on mobile at 96 px.
- [ ] **Step 3:** `bun run type-check && bun run lint` → no errors.
- [ ] **Step 4:** Commit `feat: add Miru cameos to services, open source and contact`.

### Task 3: Corner companion (A1)

**Files:**
- Create: `components/redesign/miru-companion.tsx`
- Modify: `app/page.tsx` (mount after `<FooterRedesign />`)

**Interfaces:**
- Consumes: `useCameoActive()` from Task 2; bust assets from Task 1.

- [ ] **Step 1:** Implement: fixed `bottom-5 right-5` (mobile `bottom-3 right-3`), 120 px / 76 px. Visible only when `#hero` is out of view, no cameo active, no input/textarea focused, and not dismissed (`sessionStorage["miru-dismissed"]`). Section → image: `about` → happy, `work` → thumbs, else wave; section → line: about "Hi, I'm Miru!", services "We automate the boring parts.", work "Real projects, real clients.", open-source "Peek at the code on GitHub.", contact "Got a project? Let's talk.". Section picked by the section crossing the viewport middle (IntersectionObserver, `rootMargin: "-50% 0px -50% 0px"`). Image swap = crossfade; bounce on swap unless reduced motion. Click toggles the bubble (`aria-expanded`); × button dismisses.
- [ ] **Step 2:** `bun run type-check && bun run lint` → no errors; `bun run build` succeeds.
- [ ] **Step 3:** Playwright pass at 1440×900 and 375×812: screenshot hero (no companion), about, services (cameo, no companion), work, contact (cameo; companion hidden while form input focused); click companion → bubble; × → gone, reload → still gone. Reduced-motion emulation: no bounce.
- [ ] **Step 4:** Commit `feat: add Miru corner companion`.

## Branch B — `feat/miru-hero`

### Task 4: Branch + rig export

**Files:**
- Modify: `D:\git\Miruway\mascot\tools\export_web.py` (add `--rig` mode)
- Create: `public/miru/rig/{torso,head,arm-r,arm-l,leg-r,leg-l}.webp`, `lib/miru-rig-data.ts` (generated)

**Interfaces:**
- Produces: `MIRU_RIG: { size: number; pieces: Record<"arm-r"|"arm-l"|"leg-r"|"leg-l", { px: number; py: number; ux: number; uy: number; len: number; half: number }>; head: { px: number; py: number }; face: { eyeL: [x,y,w,h]; eyeR: [x,y,w,h]; skin: string } }` — all in output-pixel coordinates.

- [ ] **Step 1:** `git switch refactor/services-concrete-demos && git switch -c feat/miru-hero`; commit spec + plan.
- [ ] **Step 2:** `--rig`: union bbox of all rig pieces (+16 px pad), crop every piece to it, scale so the long side is 1024, webp q85. Map pivots/axes/face from `demo.html` RIGS.chibi through the same crop+scale (use the current values: arm pivots 38.5/65.4 & 61.2/65.1, legs 43.7/78.4 & 56.2/78.4, head 50.0/54.2, axes incl. legs half 185). Assert: pieces total ≤ 500 KB; a recomposite of the webp pieces differs from the recomposite of the source pieces (downscaled) by mean < 3/255.
- [ ] **Step 3:** Commit `feat: add Miru rig assets`.

### Task 5: Hero rig component

**Files:**
- Create: `lib/miru-skin.ts`, `components/redesign/miru-rig.tsx`
- Modify: `components/redesign/hero.tsx`

**Interfaces:**
- Consumes: `MIRU_RIG` (Task 4).
- Produces: `drawLimb(ctx, img, limb, deg, elbowDeg, opts: { blend: number; elbow: [number, number] | null }): void` — port of `demo.html` `drawLimb`/`tri` unchanged in behaviour, chibi bend `{arm: 0.38, leg: 0.2}`, elbow `[0.46, 0.12]`.

- [ ] **Step 1:** Port `drawLimb`/`tri` to `lib/miru-skin.ts`.
- [ ] **Step 2:** `MiruRig`: two canvases (legs behind, arms in front) + torso img + head group (img + two eye lids), one rAF loop with eased joints. Behaviours: wave once on mount (~2.4 s), then idle breathe + blink every 2.2–5.2 s; head tilt toward the pointer x relative to the rig centre, clamped ±6°; click/tap → `both` arms up for 1.2 s. Reduced motion: no loop, static rest pose, blink only. Canvas resized via `ResizeObserver` × `devicePixelRatio`. Pause the loop when the hero is out of view.
- [ ] **Step 3:** Hero layout: rig in a right column on md+ (~min(42vw, 520px)), on mobile a 220 px rig above the overline. Text column unchanged.
- [ ] **Step 4:** `bun run type-check && bun run lint && bun run build` → pass. Playwright: 1440 and 375 screenshots at load, mid-wave, idle; pointer far left/right → head tilt sign flips; reduced motion → static; resize 1440→800 → canvas re-sized, no misalignment.
- [ ] **Step 5:** Commit `feat: add animated Miru to the hero`.
