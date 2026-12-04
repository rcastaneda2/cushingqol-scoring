# CushingQoL scoring tool

This static website scores the 12-item CushingQoL questionnaire entirely in the visitor's browser. It does not send questionnaire answers to a server or store them.

## Run locally

Open `index.html` in a browser, or start a local static server from this folder:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publish with GitHub Pages

Create a clean repository containing only these website files. In the repository settings, enable GitHub Pages from the `main` branch and the root folder. The site uses no build step or external runtime dependencies.

Do not add research response datasets, model files that contain response records, or identifying information to this repository.

## Scoring

The total score maps the 12 response codes to a 0–100 scale. The psychosocial and physical subscale scores use the fitted two-factor graded-response model parameters embedded in `scoring.js`; individual training responses are not included. Higher total and subscale scores indicate better quality of life.

The results support clinical discussion and are not a diagnosis or a substitute for clinical judgment.
