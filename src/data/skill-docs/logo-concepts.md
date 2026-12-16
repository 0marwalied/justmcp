---
name: logo-concepts
description: A focused round of three logo concept directions (A, B, C) for the user to choose from, each with a formula, a different idea carrier, a rationale, a score and a clean black drawing, plus a colour preview of the recommended one, on a single concept sheet. It learns from earlier rejected rounds and never repeats them. Use when the user wants new concepts, logo options, "something different", another direction, or to develop chosen sketches, or types /logo-concepts.
---

# Logo concepts: a new round

A concept round gives the client a real choice: three different ideas, each strong enough to build. It ends with a question, not a finished logo.

## Before drawing: learn from the history
1. Look in `logos/` for earlier rounds of the same brand (`concepts.md`, `brief.md`, boards, sketch sheets). Write `logos/<slug>/round-N-notes.md` with:
   - what was shown, and what the user said about it;
   - **what to avoid this round:** rejected carriers, typefaces, registers and motifs;
   - what the feedback asks for, in design terms. For example, "more feminine" means curves, high contrast and softer colour; "more natural" means organic stroke modulation and forms from nature; "built into the word" means the idea lives inside a letter, not beside it.
2. If there is no history, run a short discovery: up to 5 questions, or stated assumptions.

## The three directions
Each direction gets, in `logos/<slug>/concepts.md`:
- **Formula:** `A + B = mark` (for example "K + two leaves from one node = growth").
- **Carrier:** where the idea lives. All three must differ (`references/concept-patterns.md`).
- **Rationale:** what the viewer sees first and second, why it fits the brief, and where it could fail. Be honest about the weak ones.
- **Score** from 1 to 5 on one idea, 16px legibility, register, ownability and system potential. Recommend the highest.

Draw them with a build script (`build_concepts.py`): real letterforms from `scripts/glyphs.py`, and geometry computed on a grid (`references/construction.md`). Black only. Then draw **one colour preview** of the recommended concept: the wordmark in the likely palette, plus the app icon or symbol.

## Refine before showing
Look at all three rendered, and fix what fails the checklist: heavy parts that break the type's rhythm, shapes poking out of letters, ideas that read as a different object. Expect two or three iterations; that is normal.

## The sheet
Write `logos/<slug>/concepts.json` (kind `concepts`; items with label, title, formula, note and `recommended: true` on one; a closing `question`), run `python3 <skill-dir>/scripts/sheet.py logos/<slug>/concepts.json`, open it, and check it.

## Hand-over
Describe each direction in two lines, recommend one, and give the reason in a single sentence. **Ask which one to build.** Don't build the full system until the user picks. When they pick, continue with `logo-maker` (full process) or `logo-present`.
