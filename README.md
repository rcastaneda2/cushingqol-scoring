# CushingQoL scoring tool

This static website scores the 12-item CushingQoL questionnaire entirely in the visitor's browser. It does not send questionnaire answers to a server or store them.

## Live site

https://rcastaneda2.github.io/cushingqol-scoring/

The [About page](./about.html) provides questionnaire background, author contacts, acknowledgments, and references.

## Run locally

Open `index.html` in a browser, or start a local static server from this folder:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Hosting

The site is published with GitHub Pages from the `main` branch and repository root. It uses no build step or external runtime dependencies.

Do not add research response datasets, model files that contain response records, or identifying information to this repository.

## Scoring

The total score maps the 12 response codes to a 0–100 scale. The psychosocial and physical subscale scores use the fitted two-factor graded-response model parameters embedded in `scoring.js`; individual training responses are not included. Higher total and subscale scores indicate better quality of life.

Subscale results also show model-based percentile estimates, calculated by converting each z-score against the model's standard-normal reference distribution. These are estimates, not direct ranks in the study sample. No validated percentile reference is available for the 0–100 total score, so it remains a raw scaled score.

The results support clinical discussion and are not a diagnosis or a substitute for clinical judgment.
