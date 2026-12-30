# Match Oracle

A static football odds comparison dashboard. Enter decimal home, draw and away odds to compare margin-adjusted market probabilities with a historical-neighbor estimate.

## Run locally

Open `index.html` in a browser, or serve this folder with any static web server.

## Publish on GitHub Pages

1. Create a repository and upload `index.html`, `app.js` and `history.js` to its root.
2. In repository Settings → Pages, choose Deploy from a branch, then select the default branch and root folder.
3. Open the published URL shown by GitHub after deployment.

## Data and limitations

The historical records come from the supplied HTML. Their provenance and predictive performance have not been independently verified. The estimator blends normalized implied probabilities with weighted outcomes from 25 nearby odds records. It uses a 5% or 20% historical weight based on nearest distance in log-odds space. This is a heuristic, without a live AI model or current team data.

Saved predictions and results remain in browser local storage on that device and origin. CSV export is available. Clearing browser data can remove the log. No server or shared database is required.
