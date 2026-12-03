# Jira Test Strategy Builder

## Run locally

From this folder:

```powershell
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

## Configuration

For local development, the backend reads `../.env` and never returns credential values to the browser:

```text
JIRA_URL=
JIRA_EMAIL=
JIRA_API_TOKEN=
GROQ_API_KEY=
OLLAMA_BASE_URL=
```

The local parent `.env` can provide the Jira URL, email, Jira token, and Groq API key. Settings entered in the local UI are held in backend memory for that run and are not written to disk.

For Vercel, configure `JIRA_URL`, `JIRA_EMAIL`, `JIRA_API_TOKEN`, `GROQ_API_KEY`, and optionally `OLLAMA_BASE_URL` as project environment variables. Do not commit or upload `.env` files. The deployed Settings page is read-only for credentials; changes must be made in Vercel and redeployed.

## Use

Enter a Jira issue key, select Groq or Ollama, choose a model, and generate a draft. Use Settings to test Jira or AI connectivity. Strategies follow the parent `01_plan/TestStrategy.md` template and require human review.

## Deploy to Vercel

Set the Vercel project root to this folder's parent, `02_Test_Statergy_Builder`. Its `vercel.json` configures the install and build commands and bundles the strategy template with the API function. Add the environment variables above in Vercel Project Settings, enable Deployment Protection before sharing the URL, then deploy using the Vercel CLI after signing in locally with `vercel login` and running `vercel --prod` from the project root.

## Verification

Run `npm run build` to build the React frontend. Jira and AI live requests require valid credentials, permissions, a configured model, and reachable services; do not treat connection or mock checks as successful strategy generation.
