# 21-Day Mastery App Setup Guide

This guide will help you complete the Firebase, Stripe, and AI integrations for the 21-Day Mastery app.

---

## Table of Contents
1. [Stripe Payment Setup](#stripe-payment-setup)
2. [OpenAI AI Setup](#openai-ai-setup)
3. [Firebase Setup](#firebase-setup)
4. [Environment Variables](#environment-variables)

---

## Stripe Payment Setup

### Step 1: Create a Stripe Account
1. Go to [https://dashboard.stripe.com](https://dashboard.stripe.com)
2. Click "Sign up" and create your account
3. Verify your email address

### Step 2: Get Your API Keys
1. In the Stripe Dashboard, click **Developers** → **API keys**
2. You'll see two keys:
   - **Publishable Key** (starts with `pk_test_` or `pk_live_`)
   - **Secret Key** (starts with `sk_test_` or `sk_live_`)

### Step 3: Update Configuration

**Option A: Update src/config/env.js**
```javascript
export const STRIPE_CONFIG = {
  publishableKey: 'pk_test_your_actual_key',
  secretKey: 'sk_test_your_actual_key',
};
```

**Option B: Create .env.local file**
```bash
STRIPE_PUBLISHABLE_KEY=pk_test_your_actual_key
STRIPE_SECRET_KEY=sk_test_your_actual_key
```

### Step 4: Install Stripe React Native (if not already installed)
```bash
npm install @stripe/stripe-react-native
```

---

## OpenAI AI Setup

### Step 1: Create an OpenAI Account
1. Go to [https://platform.openai.com](https://platform.openai.com)
2. Sign up or log in

### Step 2: Get Your API Key
1. Go to **API Keys** section
2. Click **Create new secret key**
3. Copy the key (it will only be shown once!)

### Step 3: Add Credits (if needed)
1. Go to **Settings** → **Billing**
2. Add payment method and credits
3. Note: API calls are charged per token usage

### Step 4: Update Configuration

**Option A: Update src/config/env.js**
```javascript
export const OPENAI_CONFIG = {
  apiKey: 'sk-your_actual_openai_key',
  model: 'gpt-4', // or gpt-3.5-turbo for cheaper option
};
```

**Option B: Create .env.local file**
```bash
OPENAI_API_KEY=sk-your_actual_openai_key
```

---

## Firebase Setup

### Step 1: Create a Firebase Project
1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project**
3. Enter project name: `21x-mastery` (or your preferred name)
4. Disable Google Analytics (optional, for simpler setup)
5. Wait for project creation

### Step 2: Register Your Apps

#### For Android:
1. In Firebase Console, click the **Android** icon
2. Enter Android package name: `com.yourcompany.mastery`
3. (Optional) App nickname: "21-Day Mastery"
4. Click **Register app**
5. Download `google-services.json`
6. Place it in: `android/app/google-services.json`
7. Click **Next** and continue

#### For iOS:
1. In Firebase Console, click the **iOS** icon
2. Enter iOS bundle ID: `com.yourcompany.mastery`
3. (Optional) App nickname: "21-Day Mastery"
4. Click **Register app**
5. Download `GoogleService-Info.plist`
6. Place it in: `ios/GoogleService-Info.plist`
7. Click **Next** and continue

### Step 3: Configure Firebase in Code

The project already has Firebase SDK installed. Ensure:

**android/build.gradle** has:
```gradle
buildscript {
    dependencies {
        classpath 'com.google.gms:google-services:4.4.0'
    }
}
```

**android/app/build.gradle** has:
```gradle
apply plugin: 'com.google.gms.google-services'
```

### Step 4: Enable Firebase Services

1. **Authentication**: Build → Authentication → Get Started
   - Enable Email/Password sign-in
   
2. **Firestore Database**: Build → Firestore Database → Create Database
   - Start in test mode (or set security rules)
   
3. **Storage** (optional): Build → Storage → Get Started

---

## Environment Variables

### Creating .env.local

Create a file named `.env.local` in the project root:

```bash
# Stripe
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_key
STRIPE_SECRET_KEY=sk_test_your_stripe_key

# OpenAI
OPENAI_API_KEY=sk-your_openai_key

# Firebase (loaded from platform files automatically)
# No additional env vars needed for Firebase
```

### Important Security Notes

1. **Never commit credentials**: Add `.env.local` to `.gitignore`
2. **Use test keys for development**: Keys starting with `pk_test_` and `sk_test_`
3. **Rotate secrets regularly**: Especially in production

---

## Quick Reference

| Service | Key Location | Config Location |
|---------|--------------|-----------------|
| Stripe | Dashboard → Developers → API keys | `src/config/env.js` |
| OpenAI | Platform → API keys | `src/config/env.js` |
| Firebase Android | Console → Project Settings → Your apps | `android/app/google-services.json` |
| Firebase iOS | Console → Project Settings → Your apps | `ios/GoogleService-Info.plist` |

---

## Troubleshooting

### Stripe Issues
- **Invalid API key**: Check that you're using the correct key type (test vs live)
- **CORS errors**: Ensure your Stripe account is activated

### OpenAI Issues
- **Rate limiting**: Check your usage limits in OpenAI dashboard
- **Invalid key**: Verify the key format starts with `sk-`

### Firebase Issues
- **Package name mismatch**: Ensure Android package name matches in all places
- **google-services.json error**: Verify the file is valid JSON
- **Build errors**: Run `cd android && ./gradlew clean`

---

## Next Steps

After completing setup:
1. Test Stripe payments in test mode
2. Verify OpenAI generates roadmaps
3. Test Firebase authentication
4. Build and test on device/emulator

For help, check:
- [Stripe Docs](https://stripe.com/docs)
- [OpenAI Docs](https://platform.openai.com/docs)
- [Firebase Docs](https://firebase.google.com/docs)

