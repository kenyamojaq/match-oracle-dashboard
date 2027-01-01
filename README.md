# Match Oracle OpenAI edition

The original dashboard design, historical data, four analyst prompts and result scoreboard are retained. OpenAI Responses replaces the Claude runtime. Results are saved in the current browser's local storage.

## Run

Install Node.js 20 or later. Set OPENAI_API_KEY in the server environment and optionally OPENAI_MODEL to a model available to your API account. Run npm start and open http://127.0.0.1:3000.

On PowerShell, set the key for the current terminal with $env:OPENAI_API_KEY = 'your-key' before npm start. Keep keys out of source files and GitHub. The default model is gpt-5.4-mini.

Each analysis makes four API requests and may incur charges. An OpenAI API account with billing and model access is required. ChatGPT and Codex subscriptions do not supply an API key.

## Hosting

GitHub Pages serves static files only. Run server.mjs on a Node-capable host for live AI. The server defaults to loopback for local use. Public deployment needs a separately managed access-controlled hosting setup and persistent browser storage remains per device. Configure PORT and HOST as required by your host, and supply OPENAI_API_KEY through its environment settings.

## Render preview

The included render.yaml describes a free Node web service. In Render, create a Blueprint from this repository and supply OPENAI_API_KEY in the service environment. Free services can sleep and have usage limits.

The example server exposes a billable API endpoint. Use it locally or behind an access-controlled hosting layer before making it available to other people. A Render account and OpenAI API billing are separate from GitHub and ChatGPT subscriptions.

Historical data was supplied in the original HTML. Its provenance and predictive accuracy have not been independently verified. No live team news is included.
