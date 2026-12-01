# Sutharsan C — Cinematic Portfolio V5

## Preview locally (Windows / uv)

Open the extracted project root in VS Code. With your existing Python environment activated:

```bash
python tools/generate_assets.py
python -m http.server 8080
```

Or use `uv run python` for both commands. Open http://localhost:8080 and refresh with Ctrl+F5.

## What changed

- Two layered, rotating credential decks with active photo/certificate, title, issuer/details, next/previous, pause and original-file links. The decks pause off-screen, on hover or keyboard focus, and respect reduced motion.
- Six original SVG character states: camera, physics book, sensor, calibration display, coding laptop and AI network. Scroll and chapter buttons update both the character and the gold path.
- The opaque, compact sticky timeline measures its own height plus the nav height when positioning a selected chapter, so chapter text is not placed behind the timeline.
- Minimal hero copy, seamless portrait fade, compact technology pills, project repository links and light/dark mode. Optional original ambient sound remains off by default.

## Updating assets

Keep `photos/Profile.jpg` as the portrait. Add awards to `awards/` (existing non-profile photos in `photos/` are also included). Add new certificates as images or PDF files in `certifications/` (lowercase). Run `python tools/generate_assets.py` again after adding files. Current original PDFs and their pre-generated thumbnails are included; new PDF thumbnails are generated if Poppler's `pdftoppm` is installed, otherwise the certificate remains a clickable document card. Docker installs Poppler and generates thumbnails and the manifest during build.

## Existing deployment

Copy the files into your existing repository, preserving `.git`, your local virtual environment, and any newer personal assets. The GitHub Actions workflow is unchanged. The Dockerfile now includes the photos in the manifest generation stage and copies generated certificate previews to nginx. Review the website locally before pushing to `main`.

```bash
git add .
git commit -m "Improve journey navigation and rotating credential stacks"
git push origin main
```

The existing GHCR and Render deploy-hook pipeline still applies. No Vercel migration is required. Browser rendering and live Docker/Render deployment have not been verified in this revision; JavaScript syntax, local asset references, manifest records, original-file integrity and archive integrity were checked. The character is a stylized illustration, not a realistic portrait. The sample screenshot was used only as a layout reference; its awards and photos are not included.
