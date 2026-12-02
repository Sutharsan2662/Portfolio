# Sutharsan C — Cinematic Portfolio V9

## Local preview (Windows / uv)

Copy the contents into your existing repository. Keep `.git` and your local virtual environment.

```bash
uv run python tools/generate_assets.py
uv run python -m http.server 8080
```

Open http://localhost:8080 and refresh with Ctrl+F5.

## Project archive

Ten projects grouped by year, month and day, latest first. Six Capstone entries use the latest observed folder commits; RAG uses its Render deployment workflow update (2026-11-24) and AptitudeIQ its v1.1.0 release (2026-12-02). Dates are milestones, not asserted completion dates. FixGenAI is displayed with its year only (2026). TranslateIQ is dated May 2026 and shown as a project overview.

The interactive previews are browser-only: keyword retrieval for RAG and deterministic work-rate computation for AptitudeIQ. They do not run the original LLM backends. Set verified public HTTPS app URLs in the `hosted` object at the beginning of `demos.js` to enable live-app links. Secure the RAG collection deletion endpoint, visitor isolation and usage limits before exposing it publicly.

## Contact and resume

The hero includes click-to-call and mailto links. The supplied `resume.pdf` is preserved byte-for-byte. Resume links carry a version query; update it when replacing the PDF (e.g. `resume.pdf?v=20261203`). Nginx requires revalidation for the resume. Export Word resumes to PDF before replacing it.

## Assets and motion

Original profile, art, animated characters, themes, technology marquees and layered recognition decks remain. Global music and pause-motion controls and audio playback are removed; reduced-motion preferences and individual deck pause controls remain. The unused audio asset stays in the archive. AIML/Guvi courses are excluded from the generated credential manifest. Add photos to `awards/` or non-profile images to `photos/`; certificates go in lowercase `certifications/`. Regenerate locally after changes; Docker runs the generator automatically.

## Deploy

The original GitHub Actions workflow is unchanged. The Dockerfile additionally copies `demos.js`.

```bash
docker build -t portfolio-v9 .
docker run --rm -p 8080:80 portfolio-v9
```

After local review, commit and push to main. Check both Actions and Render.

```bash
git add .
git status
git commit -m "Add chronological project archive and update portfolio contact"
git push origin main
```


## V8 updates
- TranslateIQ is placed under May 2026.
- Project archive uses rectangular showcase cards grouped by year and month.
- Tools section heading is now 'Tools used'.

## V9 corrections
Removed duplicated project markup; exactly ten unique cards remain. Restored RAG and AptitudeIQ interactive preview controls, corrected the August group, and removed the page-level reading progress bar and hero scroll label. The animated career pipeline remains unchanged.
