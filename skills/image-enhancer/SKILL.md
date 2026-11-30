---
name: image-enhancer
description: Enhance, upscale, denoise, sharpen and color-correct photos locally with a bundled Python script (batch supported). Use when the user asks to improve image quality, make a photo sharper or larger, remove noise, brighten a dark photo, or clean up a document photo.
---

# Image Enhancer

Non-generative enhancement: it improves what is already in the image and never invents content. For heavy restoration (tears, missing areas, colorizing) use a generative image tool with the prompts in `prompts/` instead.

## Workflow

1. Identify the image(s) and the goal (sharper, larger, less noise, brighter, document clean-up).
2. Install dependencies once: `pip install pillow numpy opencv-python-headless`
3. Pick a preset and run the script (never overwrite the original; output goes to a new folder):

```bash
python scripts/enhance.py INPUT [INPUT ...] -o OUTPUT_DIR --preset auto --scale 2
```

| Preset | Use for |
|---|---|
| `auto` | General photos (default) |
| `lowlight` | Dark / night / indoor photos: lifts shadows, stronger denoise, fixes color cast |
| `portrait` | People: gentler contrast and sharpening, keeps skin natural |
| `scan` | Photographed documents: white-balance paper, strong sharpening, no local contrast |

Useful flags: `--scale 1` keeps the size, `--scale 4` quadruples it, `--denoise N` (0-15), `--sharpen N` (0-2), `--format jpg|png|webp`, `--max-side 8000`.

4. Inspect the result next to the original. If it looks over-processed (halos, waxy skin, blotchy sky), lower `--sharpen` or `--denoise` and re-run.
5. Report input and output sizes and where the files were saved.

## Rules

- Never overwrite the user's original file.
- Do not claim to add real detail: Lanczos upscaling and sharpening make an image look cleaner, they do not recover lost information.
- Warn the user when the source is very small (under ~400 px on the long side); expect modest results.
- Text in documents is not rewritten by this tool; for important documents check legibility manually.
