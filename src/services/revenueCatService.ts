import Purchases, { LOG_LEVEL, PurchasesPackage } from 'react-native-purchases';
import { Platform } from 'react-native';

const REVENUECAT_API_KEY = {
    // IMPORTANT: 'test_' keys ONLY work for local dev. 
    // For Play Store (even testing tracks), you MUST use Public SDK Keys (goog_... / appl_...)
    development: 'test_vBTtneBHosDnTBYhkLxHWnVDHlx',
    ios: 'appl_placeholder',
    android: 'goog_BgHhpRCVrircpaRCsQAChLLHFsg',
};

const ENTITLEMENT_ID = 'FaithFlow Pro';

export const RevenueCatService = {
    initialize: async (userId: string | null) => {
        try {
            Purchases.setLogLevel(LOG_LEVEL.DEBUG);

            // Safety check for placeholder keys to avoid crashes in Expo Go
            if (REVENUECAT_API_KEY.ios.includes('placeholder') || REVENUECAT_API_KEY.android.includes('placeholder')) {
                console.warn('RevenueCat: Using placeholder API keys. Native features are disabled.');
                return;
            }

            let apiKey = REVENUECAT_API_KEY.development;

            if (Platform.OS === 'ios' && !REVENUECAT_API_KEY.ios.includes('placeholder')) {
                apiKey = REVENUECAT_API_KEY.ios;
            } else if (Platform.OS === 'android' && !REVENUECAT_API_KEY.android.includes('placeholder')) {
                apiKey = REVENUECAT_API_KEY.android;
            }

            if (apiKey.startsWith('test_') && !__DEV__) {
                console.error('CRITICAL: Using a RevenueCat TEST key in a PRODUCTION build. This will cause the app to close.');
            }

            await Purchases.configure({ apiKey, appUserID: userId || undefined });
        } catch (e) {
            console.error('RevenueCat initialization failed:', e);
        }
    },

    getOfferings: async () => {
        try {
            const offerings = await Purchases.getOfferings();
            if (offerings.current !== null) {
                return offerings.current.availablePackages;
            }
            return [];
        } catch (e) {
            console.error('Error fetching offerings:', e);
            return [];
        }
    },

    purchasePackage: async (pkg: PurchasesPackage) => {
        try {
            const { customerInfo } = await Purchases.purchasePackage(pkg);
            return customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;
        } catch (e: any) {
            if (!e.userCancelled) {
                console.error('Purchase error:', e);
            }
            return false;
        }
    },

    checkPremiumStatus: async () => {
        try {
            const customerInfo = await Purchases.getCustomerInfo();
            return customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;
        } catch (e) {
            console.error('Error checking premium status:', e);
            return false;
        }
    },

    restorePurchases: async () => {
        try {
            const customerInfo = await Purchases.restorePurchases();
            return customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;
        } catch (e) {
            console.error('Restore error:', e);
            return false;
        }
    },

    login: async (userId: string) => {
        try {
            await Purchases.logIn(userId);
        } catch (e) {
            console.error('RevenueCat login error:', e);
        }
    },

    logout: async () => {
        try {
            await Purchases.logOut();
        } catch (e) {
            console.error('RevenueCat logout error:', e);
        }
    }
};
