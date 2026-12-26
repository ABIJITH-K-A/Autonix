# AUTONIX 2027 / ZAKARA 27

## Google Sheets registration setup

The registration form sends submissions to a Vercel API function, which forwards them to the Google Apps Script web app. The Apps Script writes AUTONIX registrations to `AUTONIX 2027` and ZAKARA registrations to their competition tabs:

- `paper presentation`
- `technical Quiz`
- `CAD Modelling`
- `Identify the components`
- `Mind to model`
- `visual quest`
- `sign Quest`
- `Mechanic Says`

The Apps Script creates a missing tab and adds column headers to an empty tab.

1. Open the registration spreadsheet and choose **Extensions → Apps Script**.
2. Replace the editor contents with [`Code.gs`](../google-apps-script/Code.gs) and save.
3. In **Project Settings → Script Properties**, add `REGISTRATION_SECRET` with a unique, random secret (at least 32 characters).
4. Choose **Deploy → New deployment → Web app**, set **Execute as** to you, and set access to **Anyone**. Deploy and copy the web app URL.
5. In Vercel project settings, add `GOOGLE_APPS_SCRIPT_URL` with that URL and `GOOGLE_APPS_SCRIPT_SECRET` with the same secret from step 3. Add the variables to each environment you deploy, then redeploy.

The secret stays server-side; do not add it to frontend environment variables. The form only confirms registration after the Apps Script reports that the spreadsheet write succeeded.

For local development with the deployed function and environment variables, use `vercel dev` from the repository root.
