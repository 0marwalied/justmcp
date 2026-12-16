---
name: logo-present
description: Builds the presentation for an existing logo. Completes the logo system (horizontal, stacked, icon, wordmark, mono, reversed), writes the colour and typography rationale, and produces a client-ready single-file HTML board with construction, scale test, mockups and self-critique. Use when the user has a logo and wants a presentation, brand board, logo sheet, case study or brand guidelines page, or types /logo-present.
---

# Logo present: the board

A good presentation sells the thinking, not only the picture. This skill takes a finished mark (from `logo-maker`, `logo-refine`, or the user's own SVG) and presents it like a studio case study.

## 1. Gather
- The project folder `logos/<slug>/` with the mark in `svg/`. If the user gives a file, copy it in as `svg/primary.svg` and rebuild it as a script if lockups are needed.
- The brief: read `brief.md` and `concepts.md` if they exist. Otherwise ask 3 short questions (what the brand is, the feeling, where the logo is used most) or state assumptions.

## 2. Complete the system
Make sure these exist (build any that are missing, all text outlined): `horizontal`, `stacked`, `icon`, `wordmark`, `mono-black`, `reversed`, `icon-reversed`, plus `construction.svg` and `clearspace.svg`. Optional: `pattern-tile`, app icons in brand colours. Run `python3 <skill-dir>/scripts/check_svg.py logos/<slug>/svg/*.svg`.

## 3. Colour and type
Follow `references/colour-type.md`: 2 to 4 named colours, each with a role, a reason tied to the brief and a contrast check; a primary and a secondary typeface, with reasons and licence notes.

## 4. Board
Fill `logos/<slug>/project.json` (schema: `references/presentation.md`): story, brief answers, concepts (if any), formula parts, construction notes, variants with backgrounds, mockup ids, palette, type and an honest critique. Then:
```bash
python3 <skill-dir>/scripts/build_board.py logos/<slug>/project.json
```
Open it and screenshot it. Check that every tile shows its mark, reversed marks are visible, the 16px icon reads, nothing overflows, and there is no placeholder text. Fix and rebuild.

## 5. Hand-over
Give the board link, the one-sentence idea, the file list, and the next steps: a print test, a font licence check and a trademark search.
