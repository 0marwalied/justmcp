---
name: logo-refine
description: Professional refinement of an existing logo. Audits the mark, then fixes geometry, optical corrections, spacing and kerning, stroke consistency, small-size legibility and file quality, and delivers a before/after sheet with every change explained. Works on logos made with logo-maker or any SVG the user provides. Use when the user wants to polish, refine, tighten, clean up, make a logo look professional, fix spacing or kerning, or prepare a logo for production, or types /logo-refine.
---

# Logo refine: the professional pass

The difference between "nice idea" and "studio work" is in this pass. **Don't change the idea.** Make it precise, balanced and robust. If the user supplies an SVG that wasn't built here, first rebuild it as a script, so every refinement is repeatable.

## 1. Set up
- Project folder `logos/<slug>/`. If the mark came from elsewhere, copy it to `svg/original.svg`.
- Snapshot: `python3 <skill-dir>/scripts/version.py snapshot logos/<slug> --note "Before refinement"`.
- Audit: `python3 <skill-dir>/scripts/audit.py logos/<slug>/svg/*.svg`. Note the node counts, tiny segments, colours and centre offsets.

## 2. Diagnose (write `refine-notes.md`)
Look at the mark large, at 48px and at 16px, on light and dark. Check each item, and write what you see:
1. **One idea**: is anything decorative that could go?
2. **Geometry**: do the stems share one width, the corners one radius, and do curves come from true circles or ellipses?
3. **Optical corrections**: round and pointed letters should overshoot by 1.5 to 3%; horizontals should be about 8% thinner than verticals; symbols should sit on the optical centre (slightly above the geometric one); a circle beside a square needs about 3% more size.
4. **Spacing**: even colour across the word, judged by the area between letters, not their boxes. Check pairs like AV, KA, LT and round-to-straight. Tracking should be +2 to 8% for caps logos.
5. **Stroke logic**: the same terminal angle and the same contrast, so a custom glyph matches its typeface.
6. **Small size**: does it close up, or do hairlines vanish? If so, plan a heavier small-size cut of the icon.
7. **File quality**: fewer and cleaner nodes, no tiny segments, real holes, outlined text, no stray colours.

## 3. Fix
Edit the build script, not the exported files, so every version updates together. Work in the order above. Save `svg/icon-small.svg` if a small-size cut was needed. Run `check_svg.py` and `audit.py` again; the numbers should improve or hold.

## 4. Show it
```bash
python3 <skill-dir>/scripts/version.py compare logos/<slug> v1 current --changes "Thinned horizontals 8%;Kerned K–A −6;Raised icon 2% to optical centre"
```
Open the compare sheet and check that every change is visible and none is a regression. If a board exists, rebuild it.

## 5. Hand-over
Give the list of changes in plain words (what, why, how much), the before and after audit numbers, and anything you deliberately did **not** change and why. Offer `logo-present` if there is no board yet.
