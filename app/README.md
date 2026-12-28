# AUTONIX 2027 / ZHAKARA 27

## Google Sheets registration setup

The registration form sends submissions to a Vercel API function, which forwards them to the Google Apps Script web app. The browser receives the registration result and confirmation-email delivery status; it does not read spreadsheet data. The Apps Script routes registrations to four spreadsheets: ZHAKARA 27 technical, ZHAKARA 27 non-technical, AUTONIX 2027 technical, and AUTONIX 2027 non-technical. Each competition has a separate sheet named after its event in the corresponding spreadsheet. Missing event sheets are created automatically.

Each competition in AUTONIX and ZHAKARA has its own registration page. AUTONIX registrations require a team name and three or four participants; each participant's name, college, department, year, roll number, valid-format `@kongu.edu` email, and Indian mobile number are recorded. ZHAKARA registrations require a team name and three or four participants; each participant's name, college, department, year, valid-format email, and Indian mobile number are recorded. ZHAKARA registrants upload their payment screenshot to the shared Drive folder linked on the registration form. After a registration is saved, the system attempts to email each participant at their submitted address with the event, competition, team name, and only their own submitted details. AUTONIX continues to require `@kongu.edu`; ZHAKARA accepts any valid-format email. Email delivery can be limited by the sending account's Google Apps Script quota. Mobile numbers must contain 10 digits beginning with 6–9, optionally prefixed with `+91`. Email ownership/deliverability and college names are not independently verified; college remains free text. ZHAKARA registration costs ₹200 per head; payment is not verified by the form.

1. Open any of the four registration spreadsheets and choose **Extensions → Apps Script**.
2. Replace the editor contents with [`Code.gs`](../google-apps-script/Code.gs) and save.
3. In the Apps Script editor, run `setupRegistrationSheets()` and authorize access to the four spreadsheets and email sending.
4. In **Project Settings → Script Properties**, add `REGISTRATION_SECRET` with a unique, random secret (at least 32 characters).
5. For an existing deployment, choose **Deploy → Manage deployments → Edit**, select **New version**, set **Execute as** to you, and set access to **Anyone**. For a first deployment, choose **Deploy → New deployment → Web app** with those settings. Deploy and copy the web app URL; update Vercel's `GOOGLE_APPS_SCRIPT_URL` if the URL changed.
6. In Vercel project settings, add `GOOGLE_APPS_SCRIPT_URL` with that URL and `GOOGLE_APPS_SCRIPT_SECRET` with the same `REGISTRATION_SECRET` from step 4. Add the variables to each environment you deploy, then redeploy.
7. Set `ZHAKARA_REGISTRATION_PASSWORD` in Vercel project settings to the private developer password. Keep it server-side and redeploy; do not add it to frontend environment variables.

The secret stays server-side; do not add it to frontend environment variables. Spreadsheet IDs are in the Apps Script source and are not credentials; anyone with access to that source can see them. Restrict spreadsheet sharing to intended accounts—IDs alone do not grant access. Confirmation email failures do not undo a saved registration; the form reports when delivery could not be confirmed. Payment is not verified by the form.

For local development with the deployed function and environment variables, use `vercel dev` from the repository root.

## Send a local test confirmation email

The development-only `POST /api/test-email` endpoint sends one sample confirmation to `suriyassuriya@gmail.com` and does not write a registration to Sheets. It is disabled when `NODE_ENV` or `VERCEL_ENV` is `production`. The request accepts only an event ID and competition; the sample participant and recipient are fixed in the server code.

After updating and redeploying the Apps Script code above, start `vercel dev` from the repository root and send this request from PowerShell:

```powershell
Invoke-RestMethod -Method Post -Uri 'http://localhost:3000/api/test-email' -ContentType 'application/json' -Body '{"eventId":"autonix-2027","competition":"Paper Presentation"}'
```
