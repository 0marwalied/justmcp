---
name: logo-sketch
description: Rough logo exploration. Quickly sketches 6 to 9 different logo ideas for a name and renders them as hand-drawn pencil or ballpoint sketches on dot-grid paper, with construction lines and hatching, on one sketch sheet to choose from. Use when the user wants rough work, logo sketches, quick ideas, thumbnails, exploration or brainstorming before committing to a direction, or types /logo-sketch.
---

# Logo sketch: rough exploration

The sketch stage of a studio: many ideas, fast, nothing polished. The goal is **range**, and a clear answer to "which of these is worth building?". Sketches are drawn on a real grid, so the good ones can go straight into concepts without being redrawn.

## Rules for sketching
- **Quantity with variety.** 6 to 9 ideas, and no two with the same carrier (letter substitution, negative space, letters-become-object, monogram, symbol + wordmark, one gesture, pure wordmark; see `references/concept-patterns.md`). Change the typeface or register between some of them.
- **One idea each, said in one line.** If a sketch needs a paragraph, it is not ready.
- **Rough is fine; random is not.** Skip optical corrections, lockups and colour, but draw every sketch on the grid with real letterforms.
- **Name first.** Mine the name (meaning, shapes hiding in the letters, sounds, translations) before drawing anything.

## Steps
1. **Quick brief** (3 lines in `logos/<slug>/sketch-brief.md`): what it is and for whom, the feeling, and the name's hidden shapes. If the user gave little, assume, and say what you assumed. Don't run a long questionnaire at this stage.
2. **Draw** with a small build script `logos/<slug>/build_sketches.py`. Outline letters with `scripts/glyphs.py` (use `scripts/logokit.py` helpers) and write `svg/sketch-01.svg` … `svg/sketch-09.svg` in black. Keep each idea to a few minutes of geometry.
3. **Make them hand-drawn:**
   ```bash
   python3 <skill-dir>/scripts/sketchify.py logos/<slug>/svg/sketch-*.svg --out logos/<slug>/sketches --style pencil
   ```
   Styles: `pencil` (graphite), `ink` (blue ballpoint), `marker` (black felt-tip). Add `--hatch 2` for cross-hatching and `--seed N` for a different hand.
4. **Sheet:** write `logos/<slug>/sketches.json`:
   ```json
   {"title": "Brand", "subtitle": "Sketches · round 1", "kind": "sketch",
    "intro": "Nine rough directions. Pick 1–3 to develop.",
    "items": [{"svg": "sketches/sketch-01.sketch.svg", "label": "01", "title": "Leaf K", "note": "The K's arms are leaves."}],
    "question": "Which sketches should go forward?"}
   ```
   Then run `python3 <skill-dir>/scripts/sheet.py logos/<slug>/sketches.json`.
5. **Look at the sheet** in a browser. Remove any sketch that duplicates another or doesn't read, and replace it.
6. **Hand over:** list the sketches in one line each, name your two favourites and why, and ask which ones to develop. Suggest the next step: `logo-concepts` to develop the picks, or `logo-maker` for the full process.

## Files
`logos/<slug>/sketch-brief.md`, `build_sketches.py`, `svg/sketch-*.svg` (clean black), `sketches/*.sketch.svg` (hand-drawn), `sketches.json`, `sketches.html`.
