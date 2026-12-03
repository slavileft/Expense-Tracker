# 💶 Expense Tracker

A simple personal expense tracker built with **React Native (Expo)** and **Supabase**.

## 📲 Download the app (APK)

**➡️ [Download the Android APK from Expo.dev page](https://expo.dev/accounts/best-digital/projects/best-expense-tracker/builds/98cf082f-0d66-494a-95cc-9b9dfb8a99f8)**

**➡️ [Download the Android APK from Git](https://github.com/slavileft/Expense-Tracker/releases/download/first/expense-tracker.apk)**

## 🧑 Example user

**User: st.lefterov@abv.bg**

**Pass: 123456**

---

## 🛠 Tech stack

- React Native + Expo (SDK 58)
- React Navigation (native stack + bottom tabs)
- Supabase **REST API** (Auth, Database, Storage) – requests are made with plain `fetch`
- `expo-secure-store` – secure session storage
- `expo-image-picker` – camera / gallery
- `@react-native-community/datetimepicker` – date input

## 🚀 Installation and running the project

**Requirements:** Node.js 20+, and the **Expo Go** app on your phone (or an Android emulator).

### Supabase setup (one time, ~5 minutes)

1. Create a free project at [supabase.com](https://supabase.com).
2. Go to **Authentication → Providers → Email** and turn **OFF** "Confirm email" (so a new user can log in right after registering).
3. Creates the `expenses` table, the security rule "every user sees only their own expenses" and the `receipts` storage bucket.
4. Go to **Project Settings → API** and copy the **Project URL** and the **anon / publishable key**.
5. Open [`src/config.js`](src/config.js) and paste them into `SUPABASE_URL` and `SUPABASE_ANON_KEY`.

### Build the APK

```bash
npm install -g eas-cli
eas login
eas build:configure          # only the first time
eas build -p android --profile preview
```

When the build finishes, EAS prints a download link for the `.apk` file – paste it at the top of this README.

---

# 📘 Functional Guide

## Project Overview

**Application Name:** Expense Tracker

**Application Category / Topic:** Finance

**Main Purpose:**
Expense Tracker helps a person keep track of their personal spending. The user records every expense with an amount, category, date and an optional receipt photo, and the app shows how much has been spent this month compared to a monthly budget. It solves the problem of not knowing where the money goes.

## User Access & Permissions

### Guest (Not Authenticated)

A guest can only see the **Auth screens**:
- **Login** – log in with email and password
- **Register** – create a new account

No other screen can be opened without being logged in.

### Authenticated User

- **Main sections / tabs:** Home (Dashboard), Expenses, Profile
- **Details screens:** Expense Details (opened from the list or from "Recent" on the dashboard)
- **Create / Edit / Delete actions:**
  - Create – "+" button on the Expenses list → *Add expense* form
  - Edit – "Edit" button on the Details screen → *Edit expense* form
  - Delete – "Delete" button on the Details screen (with a confirmation)
  - The user can also change the monthly budget and log out on the Profile tab

## Authentication & Session Handling

### Authentication Flow

1. **App start:** `AuthProvider` looks in the secure storage for a saved session while a loading spinner is shown.
2. **Checking the status:** if a session exists, its refresh token is exchanged for a new access token using the Supabase Auth REST API. If this succeeds, the user is considered logged in; if there is no session or it is not valid, the user is logged out.
3. **Login / Register:** the form is validated, then the request is sent to Supabase (`/auth/v1/signup` and `/auth/v1/token`). On success the session is saved and the root navigator automatically switches to the Main tabs.
4. **Logout:** the Profile screen calls `/auth/v1/logout`, deletes the saved session and the root navigator automatically shows the Login screen.

### Session Persistence

- **How is the user session stored?** In the phone's secure storage using `expo-secure-store` (not AsyncStorage).
- **How is automatic login handled?** When the app is restarted, the saved refresh token is used to get a fresh access token, so the user goes straight to the Main app without logging in again.

## Navigation Structure

### Root Navigation Logic

The **Root navigator** (native stack) checks the session. If there is **no session**, it contains only the **Auth stack**. If the user is **signed in**, it contains only the **Main tabs**. The other group does not exist at all, so a logged-out user cannot reach any internal screen.

### Main Navigation

**3 bottom tabs:**
1. **Home** – Dashboard
2. **Expenses** – contains the Expenses stack
3. **Profile** – budget and logout

### Nested Navigation

- **Yes.** The *Expenses* tab contains an **Expenses stack** (stack inside a tab).
- Screens in the stack: **Expense List → Expense Details → Add / Edit expense**.
- The Auth stack contains **Login** and **Register**.
- In total there are **4 navigators** (Root stack, Auth stack, Main tabs, Expenses stack) and **7 screens**. The dynamic screens (they change their content based on data or route params) are **Expense List**, **Expense Details**, **Add / Edit expense** and the **Dashboard**.

## List → Details Flow

### List / Overview Screen

- **What type of data is displayed?** All expenses of the user (icon, title, date and amount), newest first.
- **How does the user interact with the list?** Tap an expense to open its details, use the category chips to filter, pull down to refresh, and use the "+" button to add a new expense.

### Details Screen

- **How is navigation triggered?** By tapping an item in the list (or in "Recent" on the dashboard).
- **What data is received via route parameters?** `expenseId` – the details screen uses it to load the expense from the server. The Edit button sends the whole `expense` object to the form screen.

## Data Source & Backend

### Backend Type

**Real backend – Supabase** (PostgreSQL database, Auth and Storage), used only through its **REST API** with `fetch`. No data is hardcoded.

## Data Operations (CRUD)

### Read (GET)

- The Expenses list loads all expenses (`GET /rest/v1/expenses`).
- The Dashboard loads the expenses of the current month and calculates the total, the budget progress, the top categories and the recent expenses.
- The Details screen loads one expense by its id.
- The list and the dashboard support **pull-to-refresh**.

### Create (POST)

The user taps "+" on the Expenses list, fills in the *Add expense* form and presses "Add expense". The app sends `POST /rest/v1/expenses` (after uploading the receipt photo, if there is one) and goes back to the list, which reloads.

### Update / Delete (Mutation)

- **Both operations are implemented.**
- **Update (PATCH):** the "Edit" button opens the same form filled with the old values; saving sends `PATCH /rest/v1/expenses?id=eq.<id>`.
- **Delete (DELETE):** the "Delete" button asks for confirmation and sends `DELETE /rest/v1/expenses?id=eq.<id>`.
- **UI update:** the screens reload their data when they get focus again, so the Details screen shows the new values after editing and the list no longer contains a deleted expense.

## Forms & Validation

### Forms Used

1. Login form
2. Register form
3. Add / Edit expense form
4. Monthly budget form (Profile)

### Validation Rules

| Field | Rules |
|---|---|
| Email (Login, Register) | required, must be a valid email format |
| **Password (Register)** | **required + at least 6 characters** (multiple rules) |
| Confirm password (Register) | required, must match the password |
| Title (Expense) | required, 2–40 characters |
| Amount (Expense) | required, must be a number, greater than 0 |
| Category (Expense) | required – one must be selected |
| Note (Expense) | optional, at most 100 characters |
| Monthly budget (Profile) | required, must be a number, greater than 0 |

**Input controls beyond plain text:** `Switch` (recurring expense), `DateTimePicker` (date) and a custom category picker (chips).

**Keyboard & safe area:** every form screen uses `KeyboardAvoidingView` with a `ScrollView` and `SafeAreaView`, and the status bar is configured with `expo-status-bar`.

## 10. Native Device Features

### Used Native Feature(s)

- **Camera / Image Picker** (`expo-image-picker`)

### Usage Description

- **Where is it used?** On the *Add / Edit expense* form, in the "Receipt photo" section.
- **What functionality does it provide?** The user can take a photo of a receipt with the camera or choose one from the gallery. The photo is uploaded to Supabase Storage, its link is saved with the expense, and it is displayed on the Expense Details screen.

## 11. Typical User Flow

1. The user opens the app for the first time and registers with an email and password.
2. The app opens the Dashboard, which is empty, and the user goes to the **Expenses** tab.
3. The user taps **+**, enters "Groceries", 54.20, category Food, picks the date, attaches a receipt photo and saves.
4. The new expense appears in the list. The user taps it to see the details and can edit or delete it.
5. On the **Home** tab the user sees the total spent this month, the progress against the budget and the top categories.
6. On the **Profile** tab the user sets a monthly budget and finally logs out. The next time the app is opened, the user logs in again (or is logged in automatically if they did not log out).

## 12. Error & Edge Case Handling

- **Authentication errors:** invalid or missing fields show messages under the inputs; wrong credentials or an already registered email show the server message in a red box on the form. An expired session logs the user out automatically.
- **Network or data errors:** while data loads a spinner is shown; if a request fails an error screen with a **"Try again"** button is shown; errors when saving are shown in the form and the button stops loading so the user can retry.
- **Empty or missing data states:** friendly messages for an empty list ("No expenses yet. Tap + to add your first one."), an empty category filter, an empty dashboard and an expense without a receipt photo.
