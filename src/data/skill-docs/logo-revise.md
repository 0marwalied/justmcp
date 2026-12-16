---
name: logo-revise
description: Client revisions for an existing logo. Turns feedback into a numbered change list, flags requests that would weaken the idea and offers alternatives, applies only the agreed changes, keeps versions (v1, v2…) with a changelog, and delivers a before/after comparison plus updated files and board. Use when the user passes on client feedback or asks for changes to a logo, such as "make it bolder", "change the colour", "client wants…", "try the K differently", "revision 2", or types /logo-revise.
---

# Logo revise: client feedback rounds

Revisions are where trust is built: every request is heard, nothing changes by accident, and the client can always go back.

## 1. Understand the feedback
Write `logos/<slug>/revision-N.md`:
- The feedback, quoted.
- A **change list**, numbered, with each item turned into a concrete design change. "Feels heavy" becomes "reduce the stem from 1.8u to 1.6u and open the tracking +2%".
- For each item: **do**, **do with a twist** (when a literal reading would hurt the logo, propose a better way to reach the same goal), or **question** (ambiguous: ask before acting).
- If the feedback contradicts the core idea, say so kindly and give one or two alternatives.

When anything is marked *question*, ask the user first, in one short message, and stop. Otherwise go ahead.

## 2. Version first
```bash
python3 <skill-dir>/scripts/version.py snapshot logos/<slug> --note "Before revision N: <one-line summary>"
```

## 3. Apply
- Change only what is on the list. Edit the build script, so every lockup, colour version and icon updates together.
- Run `check_svg.py` and `audit.py`, then rebuild the board (`build_board.py`) if one exists, and update its critique notes.
- For a colour change, update the palette, check contrast again, and re-export the reversed and app-icon versions.

## 4. Compare
```bash
python3 <skill-dir>/scripts/version.py compare logos/<slug> vN current --changes "item 1;item 2;item 3"
```
Open the compare sheet and confirm each change is visible.

## 5. Hand-over
- Each numbered item: done, done differently (and why), or waiting on an answer.
- Links to the compare sheet, the updated board and the changed files.
- How to undo: `python3 <skill-dir>/scripts/version.py restore logos/<slug> vN`.
- `version.py list logos/<slug>` shows the full history.
