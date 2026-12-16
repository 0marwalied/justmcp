---
name: logo-maker
description: Design a logo the way a professional identity studio does, in the mode the user wants. Rough sketches, a new concept round, the full process, a professional refinement, a client revision, or just the presentation. The full process runs brand discovery, three concept directions with rationale, a grid-built SVG mark, a logo system (horizontal, stacked, icon, mono, reversed), colour and type rationale and an HTML presentation board. Use when the user asks for a logo, wordmark, monogram, brand mark, logo concepts, logo sketches, logo revisions or a logo presentation, or types /logo-maker.
---

# Logo design, the studio way

Design logos like a studio, not a clip-art generator. The philosophy is "simple, refined, luxurious" and **one logo, one idea**. Every step below mirrors how professional identity designers work on paper and on screen. The full method is in `references/method.md`.

Outputs are real files: outlined SVGs (no live text) and a single self-contained `board.html`.

## Choose the mode first
People want different depths of work. Read the request and pick one mode. If it isn't clear, ask one short question that offers these options.

| Mode | The user says something like | Do this |
|---|---|---|
| **Sketch** (rough) | "rough ideas", "sketches", "explore", "quick" | Use the `logo-sketch` skill if it is installed; otherwise follow *Sketch* in `references/modes.md` |
| **Concepts** | "new concepts", "something different", "options to choose from" | `logo-concepts`, or *Concepts* in `references/modes.md` |
| **Full** (default) | "make a logo", "full identity", "logo for my brand" | The full workflow below |
| **Refine** (professional) | "polish", "make it professional", "fix the spacing", "tighten" | `logo-refine`, or *Refine* in `references/modes.md` |
| **Revise** | client feedback: "make it bolder", "change the K", "client wants…" | `logo-revise`, or *Revise* in `references/modes.md` |
| **Present** | "make a board", "presentation", "brand sheet" for an existing logo | `logo-present`, or *Present* in `references/modes.md` |

Modes chain naturally: Sketch → Concepts → Full → Refine → Revise → Present. Always say which mode you are running, and offer the next one at the end.

## Ground rules (the taste)
- **One idea per mark.** If the concept needs two sentences to explain, it is two logos. Cut one.
- **Subtract.** Each refinement pass removes something. "More shapes, less substance" is the failure mode.
- **The idea must read without explanation**, and ideally reveal itself on the second look (hidden letter, negative space).
- **One personality.** Do not mix a luxury serif, a cartoon icon and neon colour. Pick a register and hold it.
- **Black and white first.** The mark must work in one flat colour before any colour is chosen. Colour is 1 or 2 brand colours plus a neutral, and optionally a metallic for luxury.
- **Letters become the idea; don't decorate them.** When a word turns into a picture, use the word's own letterforms as the anatomy. Never fill a silhouette with text.
- **Geometry is visible and honest.** Curves come from circles, stems share widths, corners share one radius. Show the grid on the board.
- **Timeless over trendy.** No gradients, glows, bevels or drop shadows in the mark itself.
- **Premium by default.** Restraint, generous space, controlled detail. Avoid anything childish unless the brief truly calls for it, and even then keep it crafted.

## Workflow

Make a project folder first: `<cwd>/logos/<brand-slug>/` with `svg/`. Keep notes as you go in `brief.md` and `concepts.md`.

### 1. Discovery (brief)
Ask the discovery questions in `references/discovery.md`, in **one** message with up to 8 short questions. Skip anything the user already answered. If the user wants speed ("just make it", or a test run), make reasonable assumptions, state them, and continue.

Then write the **brief** in `brief.md`:
- **Brand truth**: one sentence on what the brand is, for whom, and the feeling it should leave.
- **Name mining**: what the name means, sounds like, splits into or hides (letters, shapes, translations, double meanings). Many of the best ideas start here: a name that joins two words gives two motifs; a name that means "east" suggests a rising sun.
- **Motif bank**: 8 to 15 concrete nouns tied to the product, place, values or ritual.
- **Register**: luxury / modern-tech / warm-craft / playful-bold / heritage / editorial. Pick one.
- **Competitor clichés to avoid** (for example the coffee bean, the generic leaf, the swoosh).

### 2. Concept directions (A / B / C)
Write at least three directions in `concepts.md`. Each one gets:
1. a **formula** in the form `A + B = mark` (for example "letter N + compass needle = a travel brand"; "smile + speech bubble = a messaging app");
2. the **carrier**, which says where the idea lives. Pick a different carrier for each direction. The options are in `references/concept-patterns.md`: letter substitution, negative space, letters-become-object, monogram, symbol + wordmark, lettering with one gesture, or pure wordmark;
3. a **rationale** of 2 to 3 sentences: why it fits the brand truth, what the viewer sees first and second, and where it might fail;
4. a **thumbnail SVG** (`svg/concept-a.svg` and so on), drawn quickly but on the grid. Black only.

Present the three to the user and recommend one. In autonomous or test runs, pick the strongest yourself and say why. "Strongest" means: reads at 16px, has one idea, is ownable and avoids the clichés.

### 3. Construction (build the chosen mark)
Follow `references/construction.md` exactly. In short:
- Set a **unit grid** (for example 1u = 10 SVG units) and make cap height, x-height, stem width and corner radius whole or half units.
- Get letterforms as **outlines** with `scripts/glyphs.py` (system fonts, one path per glyph), then edit the specific glyph(s) that carry the idea. Draw symbols from circles, arcs and straight lines, and compute every coordinate. Never eyeball a curve.
- For symbols reduced from a real subject, list its 5 to 8 defining features, keep the 2 or 3 that identify it, and draw only those.
- Do **optical corrections**: round letters overshoot by about 1.5 to 3% of cap height, horizontals about 8% thinner than verticals in geometric work, and spacing set by eye-area, not by bounding boxes.
- Save `svg/construction.svg`: the mark plus the grid, construction circles, key dimensions and the clear-space rule, drawn as hairlines in a muted colour.

### 4. Refinement (the professional pass)
Run this checklist and fix what fails before you continue. Record the results; they appear on the board.
- Remove one element. Is the idea still there? If yes, keep it removed.
- At 16px and 24px, does it read as the brand (not a blob)?
- Is the carrier letter still the letter? Read the word aloud from the mark.
- Do stems, curves and terminals share one logic (the same widths, radii and terminal angle)?
- Is there any filled-with-text, clip-art, gradient or effect? Remove it.
- Does it hold in pure black on white, and in white on the dark brand colour?
- Is it different from the obvious category cliché?

### 5. Lockups and variations
Export each as its own SVG in `svg/`, with all text outlined:
- `horizontal.svg`: symbol left, wordmark right. The gap equals one stem unit times N, stated in the construction notes.
- `stacked.svg`: symbol over wordmark, centred.
- `icon.svg`: symbol or monogram only, on a square viewBox with padding.
- `wordmark.svg`: wordmark only (when the symbol is separate).
- `mono-black.svg`: one colour, #000.
- `reversed.svg`: the light mark for the dark brand colour. Use a transparent background, and draw counters as true holes, not white fills.
- `icon-reversed.svg`: the light icon for dark backgrounds.
- Optional: `tagline-lockup.svg` and `pattern-tile.svg` (a mark that repeats well makes packaging and backgrounds easy).

Run `scripts/check_svg.py svg/*.svg` and fix every FAIL.

### 6. Colour and typography rationale
Follow `references/colour-type.md`. Give 2 to 4 named colours, each with a role, a one-line reason tied to the brief, and a contrast check. Choose a primary typeface (the wordmark basis, or its nearest system face) and a secondary text face, with reasons. Write the rationale in the brand's voice, not as generic colour psychology.

### 7. Presentation board
Fill `project.json` (schema in `references/presentation.md`) and run:

```bash
python3 <skill-dir>/scripts/build_board.py logos/<slug>/project.json
```

The board follows a classic identity case-study order: cover → brief → A/B/C concepts → idea formula and construction → logo system → scale test → colour → type → applications → self-critique → files. Open it in a browser (whatever browser tool this session has), screenshot it, and **look at it**. Fix anything that looks off (spacing, a variant that disappears on its background, a mark that reads poorly small) and rebuild.

### 8. Hand-over
Tell the user:
- the idea, in one sentence;
- why this direction was chosen;
- the file list;
- what you would test next. Usually: real-world print at small size, a type licence check if a non-system font is suggested, and a trademark search, which you cannot do yourself.

## Build the geometry in a script
Write the marks with a small Python build script in the project folder (`build_<slug>.py`), not by hand-typing SVG. Put the grid constants at the top, write one function per letter or part, and export every lockup from the same functions. Then a fix to one curve updates every file, and the construction diagram always matches the logo. `references/example_build_kiln.py` is a complete worked example: the grid, a custom geometric wordmark, a flame drawn from Bézier points, lockups, an icon, reversed versions, a pattern tile, and construction and clear-space diagrams.

## Tools
`<skill-dir>` is the folder this SKILL.md lives in (the base directory shown when the skill loads). It is `~/.claude/skills/logo-maker` for a manual install; plugin installs live under `~/.claude/plugins/`.

- `scripts/setup.sh` prints the path of a Python with fontTools and creates it on first run: `PY=$(bash <skill-dir>/scripts/setup.sh)`.
- `$PY scripts/glyphs.py list didot` lists installed faces. `$PY scripts/glyphs.py outline --font "Avenir Next" --style "Demi Bold" --text "NORTHWIND" --cap 100 --tracking 0.04 --json g.json --svg g.svg` writes one positioned path per glyph.
- `python3 scripts/check_svg.py svg/*.svg` checks the files before delivery.
- `python3 scripts/build_board.py project.json` builds `board.html`.
- `python3 scripts/sketchify.py svg/*.svg --out sketches/ [--style pencil|ink|marker]` redraws marks as hand-drawn sketches on dot-grid paper.
- `python3 scripts/sheet.py spec.json` builds a one-page sketch, concept, before/after or scale sheet.
- `python3 scripts/version.py snapshot|list|compare|restore <project>` keeps versions and before/after comparisons.
- `python3 scripts/audit.py svg/*.svg` reports the complexity, colours and proportions of each mark (used by refine).

## Reference files
- `references/modes.md`: the short form of every mode, for when the sibling skills are not installed.
- `references/method.md`: the full studio method and the patterns that work. Read it once per session.
- `references/discovery.md`: discovery questions and the brief template.
- `references/concept-patterns.md`: concept carriers, when each fits, and their pitfalls.
- `references/construction.md`: grid, geometry, SVG path rules and optical corrections.
- `references/colour-type.md`: palette and type rules, pairings by register.
- `references/presentation.md`: the `project.json` schema and board checklist.
