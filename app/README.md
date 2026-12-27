# AUTONIX 2027 / ZAKARA 27

## Google Sheets registration setup

The registration form sends submissions to a Vercel API function, which forwards them to the Google Apps Script web app. The browser receives only a success or error response; it does not read spreadsheet data. The Apps Script routes registrations to four spreadsheets: ZAKARA 27 technical, ZAKARA 27 non-technical, AUTONIX 2027 technical, and AUTONIX 2027 non-technical. Each competition has a separate sheet named after its event in the corresponding spreadsheet. Missing event sheets are created automatically.

Each competition in AUTONIX and ZAKARA has its own registration page. AUTONIX registrations require a team name and three or four participants; each participant's name, college, department, year, roll number, valid-format `@kongu.edu` email, and Indian mobile number are recorded. ZAKARA registrations require a team name and three or four participants; each participant's name, college, department, year, valid-format email, and Indian mobile number are recorded with the payment screenshot's HTTPS Drive link. Mobile numbers must contain 10 digits beginning with 6–9, optionally prefixed with `+91`. Email ownership/deliverability and college names are not independently verified; college remains free text. ZAKARA registration costs ₹200 per head; payment is not verified by the form.

1. Open any of the four registration spreadsheets and choose **Extensions → Apps Script**.
2. Replace the editor contents with [`Code.gs`](../google-apps-script/Code.gs) and save.
3. In the Apps Script editor, run `setupRegistrationSheets()` once and authorize access to the four spreadsheets.
4. In **Project Settings → Script Properties**, add `REGISTRATION_SECRET` with a unique, random secret (at least 32 characters).
5. Choose **Deploy → New deployment → Web app**, set **Execute as** to you, and set access to **Anyone**. Deploy and copy the web app URL.
6. In Vercel project settings, add `GOOGLE_APPS_SCRIPT_URL` with that URL and `GOOGLE_APPS_SCRIPT_SECRET` with the same `REGISTRATION_SECRET` from step 4. Add the variables to each environment you deploy, then redeploy.

The secret stays server-side; do not add it to frontend environment variables. Spreadsheet IDs are in the Apps Script source and are not credentials; anyone with access to that source can see them. Restrict spreadsheet sharing to intended accounts—IDs alone do not grant access. The form only confirms that registration data was saved after the Apps Script reports a successful spreadsheet write. Payment is not verified by the form.

For local development with the deployed function and environment variables, use `vercel dev` from the repository root.
