# Banner tools

Rebuilds every file in `assets/banners/` from one scene and the main logo.

```bash
pip install pillow numpy fonttools brotli
python3 tools/banners/compose.py            # all sizes
python3 tools/banners/compose.py story      # one size
```

- `source/scene-wide.jpg` and `scene-tall.jpg`: the bakery scene (AI-generated placeholders until the brand shoot).
- `source/front-mask-*.png`: which pixels are bread, cup and counter (white). On tall formats Pidol stands behind them, so the bottom edge of the logo is hidden and the apron wordmark stays clear.
- `specs.json`: each size, its crop of the scene, where the mascot stands (`h`, `x`, `bottom` as fractions of the frame, `behind` for tall formats) and where the headline goes. The script warns if words would land on food or on Pidol.
- Fonts are made from `design-system/fonts/` on the first run.

After the brand shoot: replace the two scenes, redraw the masks (white = foreground), check `specs.json` positions, run the script, then upload the new files to the design system's Banners assets.
