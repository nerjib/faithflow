# RevenueCat Configuration Guide for FaithFlow

To move from "Placeholder Mode" to real In-App Purchases, follow these steps to configure your RevenueCat dashboard and connect it to the app.

## 1. Dashboard Setup
1.  **Create a Project**: Log in to [RevenueCat](https://app.revenuecat.com/) and create a new project called `FaithFlow`.
2.  **Add Apps**: 
    - Add an **iOS App** and provide your Bundle ID.
    - Add an **Android App** and provide your Package Name.
3.  **API Keys**: Copy the **Public SDK API Keys** for both platforms. You will need these for the next step.

## 2. Update the App Code
> [!CAUTION]
> **Test Keys (`test_...`) will CRASH or CLOSE your app if used in a Play Store build.**
> Google Play Store (including Testing tracks) requires the real **Public SDK Key** from the RevenueCat dashboard.

Open `src/services/revenueCatService.ts` and ensure you have the correct keys for your environment:

```typescript
const REVENUECAT_API_KEY = {
    // For Local Development / Expo Go
    development: 'test_vBTtneBHosDnTBYhkLxHWnVDHlx',
    
    // For Play Store / App Store (REQUIRED for store builds)
    ios: 'appl_your_real_ios_key',
    android: 'goog_your_real_android_key',
};
```

## 3. Configure Products & Offerings
RevenueCat acts as a bridge between the app and the stores.
1.  **Entitlements**: Create an Entitlement with the ID `FaithFlow Pro`. This is what the app checks for.
2.  **Offerings**: Create an Offering with the ID `default` (ensure it is marked as "Current").
3.  **Packages**: Inside the offering, add three packages:
    - **Monthly**: Use Identifier `monthly`.
    - **Yearly**: Use Identifier `yearly`.
    - **Lifetime**: Use Identifier `lifetime`.
4.  **Products**: Attach your App Store and Google Play products to these packages.

## 4. Store Credentials (CRITICAL)
RevenueCat requires these to communicate with Apple/Google to verify transactions.

### 🍎 iOS (App Store Connect)
You need to provide a connection so RevenueCat can verify receipts.
1.  **Shared Secret**:
    - Go to [App Store Connect](https://appstoreconnect.apple.com/).
    - Go to **Users and Access** -> **Shared Secret**.
    - Generate a "Primary Shared Secret" and copy it into RevenueCat -> iOS App Settings.
2.  **In-App Purchase Key (Optional but Best Practice)**:
    - Go to **Users and Access** -> **Keys** -> **In-App Purchase**.
    - Create a new Key, download the `.p8` file, and upload it to RevenueCat.

### 🤖 Android (Google Play Console)
This is slightly more involved as it requires a "Service Account".
1.  **Create Service Account**:
    - Go to the [Google Cloud Console](https://console.cloud.google.com/).
    - Create a Service Account, name it `RevenueCat`, and give it the **Owner** role (or specifically specialized roles like "Financial Data").
2.  **Download JSON**:
    - Navigate to the **Keys** tab for that service account and select **Add Key** -> **Create new key** -> **JSON**.
    - This file is your "Credentials JSON".
3.  **Link to Play Console (The Handshake)**:
    - Go to the [Google Play Console](https://play.google.com/console/).
    - **Navigation Tip**: If you are inside an app, click **"All apps"** in the top left to return to the main dashboard.
    - Scroll all the way to the bottom of the left-hand sidebar.
    - Look for the **"Setup"** section (sometimes under **"API access"** directly or inside **"Developer account"**).
    - If you don't see "Setup", look for **"API access"** directly in the sidebar menu. 
    - Look for the **Service accounts** section at the bottom. You should see the account you created in Google Cloud listed there.
    - Click **Grant access** next to that service account.
    - In the **Account permissions** tab, you MUST check:
        - [x] **View financial data, orders, and cancellation responses**
        - [x] **Manage orders and subscriptions**
    - Click **Invite user** or **Save** at the bottom right.
4.  **Upload to RevenueCat**: Upload that JSON file into RevenueCat -> Android App Settings.

## 5. Testing in Expo
> [!IMPORTANT]
> **Native IAP logic does not work in standard Expo Go.**
> To test real purchases, you must create a **Development Build**:
> 1. Run `npx expo prebuild`
> 2. Run `npx expo run:ios` or `npx expo run:android`

## 6. Troubleshooting: Connection & Builds

### 🔌 Failed to connect to localhost:8081
If you see this error after installing the app from the Play Store (Testing) or EAS:

1.  **Development vs. Production**:
    - If you built with the **"development"** profile (`eas build --profile development`), the app is a "Development Client". It **REQUIRES** the Metro server to be running on your computer.
    - If you want a standalone app that works without your computer, you must build with the **"production"** or **"preview"** profile.

2.  **Running the Server**:
    - If you are using a Development Client, start your server with:
      ```bash
      npx expo start --dev-client
      ```
    - Ensure your phone and computer are on the **same Wi-Fi**.
    - If your phone still can't connect, try the **"Tunnel"** connection in the Expo CLI:
      ```bash
      npx expo start --tunnel
      ```

3.  **Localhost Typo**:
    - If you manually entered an IP, ensure it is `127.0.0.1` (for emulators) or your machine's **LAN IP** (for physical devices). Avoid `172.0.0.1` as it is usually a typo.

## 7. Premium UI Components
We have integrated RevenueCat's pre-built UI for a seamless experience:
- **Paywall**: Located in `src/screens/PremiumPaywall.tsx`. It uses the native `Paywall` component.
- **Customer Center**: Located in `src/screens/CustomerCenterScreen.tsx`. This allows users to manage their own subscriptions and restores.

## 7. Backend Webhooks (Optional but Recommended)
To keep your backend database (`is_premium` flag) perfectly in sync:
1. Go to RevenueCat Settings -> Webhooks.
2. Add your server URL: `https://your-api.com/api/users/subscription/webhook`.
3. The SDK will also automatically sync the status via `UserService.syncSubscriptionStatus` whenever the entitlement changes.
