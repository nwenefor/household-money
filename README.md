# Household money

One installable app with two tabs:

- **Household**: shared by you and your wife. Paychecks, what to send to each account every payday, account balances, the weekly emergency-fund check, and bills.
- **BMG**: private to whoever is signed in. Client income, gear, trips, miles and the tax set-aside.

It runs on GitHub Pages (free) and saves to Firebase (free tier). Each of you signs in with your own Google account.

---

## Setup (about 20 minutes, one time)

### 1. Create the Firebase project
1. Go to https://console.firebase.google.com and click **Add project**. Name it something like `household-money`. You can turn Google Analytics off.
2. In the project, open **Build → Firestore Database → Create database**. Choose **Production mode** and a US location.
3. Open **Build → Authentication → Get started → Sign-in method**, turn on **Google**, and save.
4. Open **Project settings (gear icon) → General → Your apps → Web (`</>`)**. Register an app (no hosting needed). Copy the `firebaseConfig` values it shows.

### 2. Lock down the data
1. In **Firestore Database → Rules**, replace everything with the contents of `firestore.rules`.
2. Change the two emails in the rules to **your Google email and your wife's**, in lowercase. Click **Publish**.

Only those two accounts can read or change household data. BMG data is only readable by the person who saved it.

### 3. Fill in the config
Open `firebase-config.js` and paste in:
- the `firebaseConfig` values from step 1.4
- the same two emails in `householdEmails`

These config values are meant to be public. The rules from step 2 are what protect your data.

### 4. Put it on GitHub Pages
1. Create a new **public** repository on GitHub, e.g. `household-money`.
2. Upload all the files in this folder (Add file → Upload files), then **Commit**.
3. Go to **Settings → Pages**. Under *Build and deployment*, pick **Deploy from a branch**, branch `main`, folder `/ (root)`, and **Save**.
4. After a minute your app is live at `https://YOUR-USERNAME.github.io/household-money/`.

### 5. Allow sign-in from your GitHub address
In Firebase: **Authentication → Settings → Authorized domains → Add domain**, and add `YOUR-USERNAME.github.io`.

### 6. Install it on each phone
Open the link, sign in with Google, then:
- **iPhone (Safari):** Share → **Add to Home Screen**
- **Android (Chrome):** menu ⋮ → **Install app**

Each of you installs it on your own phone and signs in with your own account.

---

## Good to know

- **Updates:** change a file on GitHub and the app picks it up next time it opens online.
- **Offline:** it opens offline and syncs changes when you're back online.
- **Starting data:** the database starts empty. On first open, fill in Settings (pay, wife's next payday, weekly spending, mortgage), the account amounts, and your bills. Add anything already saved with "Record any other move".
- **If sign-in fails inside the installed iPhone app:** delete the Home Screen icon, sign in once in Safari, then add it to the Home Screen again.
- **Backups:** the BMG tab has **Download CSV**. In Firebase you can also export Firestore from the console.
