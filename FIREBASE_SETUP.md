# Ajwa Opticals — Free Google Firebase Setup Guide

Follow these 5-minute steps to store all customer records in the cloud for free and protect the portal with a login:

## 1. Create a Free Firebase Project
1. Go to [console.firebase.google.com](https://console.firebase.google.com/) and sign in with a Google account.
2. Click **Create a project** (name it `ajwa-opticals`). You can disable Google Analytics to keep it simple.

## 2. Enable Staff Login (Authentication)
1. In the left sidebar, open **Build → Authentication** → **Get started**.
2. Click **Email/Password**, enable it, and click **Save**.
3. Go to the **Users** tab → **Add user** → enter your friend's email and a password. (Only accounts you add here can log into the portal.)

## 3. Create the Database (Cloud Firestore)
1. In the left sidebar, open **Build → Firestore Database** → **Create database**.
2. Choose **Start in production mode** and pick the nearest region.
3. Go to the **Rules** tab and paste these rules so only signed-in staff can read/write customer records:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /customers/{document=**} {
         allow read, write: if request.auth != null;
       }
     }
   }
   ```
4. Click **Publish**.

## 4. Connect the Portal
1. In Firebase, click the **Gear icon (Project Settings)** → scroll to **Your apps** → click the **`</>` (Web)** icon.
2. Register the app (e.g. `ajwa-opticals-web`) and copy the `firebaseConfig` values.
3. Either:
   - Click **Connect Firebase** in the Ajwa Opticals portal and paste the values, **OR**
   - Create a `.env` file in this project using `.env.example` as a template.

## 5. Free Hosting (Optional)
Deploy the built `dist/` folder for free on **Vercel**, **Netlify**, or **Firebase Hosting** (`npm run build`).
