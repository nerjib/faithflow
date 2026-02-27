import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserService } from './userService';

const PREMIUM_STATUS_KEY = '@SoulSync:isPremium';

/**
 * Service to handle persistent subscription status.
 * In a production app, this would be replaced with logic from a provider like RevenueCat.
 */
export const SubscriptionService = {
    /**
     * Persists the premium status to local storage and syncs with backend if userId provided.
     */
    async setPremiumStatus(isPremium: boolean, userId: string | null = null): Promise<void> {
        try {
            await AsyncStorage.setItem(PREMIUM_STATUS_KEY, JSON.stringify(isPremium));

            if (userId) {
                await UserService.syncSubscriptionStatus(userId, isPremium);
            }

            console.log('--- Subscription Status Updated ---');
            console.log(`Status: ${isPremium ? 'PREMIUM' : 'FREE'}`);
        } catch (error) {
            console.error('Error saving premium status:', error);
        }
    },

    /**
     * Retrieves the premium status from local storage.
     */
    async getPremiumStatus(): Promise<boolean> {
        try {
            const status = await AsyncStorage.getItem(PREMIUM_STATUS_KEY);
            return status !== null ? JSON.parse(status) : false;
        } catch (error) {
            console.error('Error reading premium status:', error);
            return false;
        }
    },

    /**
     * Clears the subscription status (useful for logout/reset).
     */
    async clearStatus(): Promise<void> {
        await AsyncStorage.removeItem(PREMIUM_STATUS_KEY);
    }
};
