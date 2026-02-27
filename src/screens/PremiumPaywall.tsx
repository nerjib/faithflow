import React from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { Crown, X } from 'lucide-react-native';
import { RevenueCatService } from '../services/revenueCatService';
import { PrimaryButton } from '../components/PrimaryButton';
import RevenueCatUI from 'react-native-purchases-ui';

const { width, height } = Dimensions.get('window');

interface PremiumPaywallProps {
    onBack: () => void;
    onSubscribe: () => void;
    onOpenAuth: () => void;
    onOpenCustomerCenter: () => void;
    isPremium: boolean;
    trialUsed: boolean;
    userId: string | null;
}

export const PremiumPaywall = ({ onBack, onSubscribe, onOpenAuth, onOpenCustomerCenter, isPremium, userId }: PremiumPaywallProps) => {

    if (isPremium) {
        return (
            <View className="flex-1 bg-secondary-dark justify-center items-center px-8">
                <Crown color="#F59E0B" size={80} />
                <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-3xl mt-6 text-center">You are a Pro!</Text>
                <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/60 text-center mt-4 mb-10">
                    Your spiritual journey is fully unlocked with FaithFlow Pro.
                </Text>
                <PrimaryButton
                    label="Manage Subscription"
                    onPress={onOpenCustomerCenter}
                />
                <TouchableOpacity onPress={onBack} className="mt-8">
                    <Text className="text-white/40">Back to Dashboard</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View className="flex-1">
            <RevenueCatUI.Paywall
                onPurchaseCompleted={() => onSubscribe()}
                onRestoreCompleted={() => onSubscribe()}
            />
            {/* Overlay Back Button if needed, or use RevenueCat's default */}
            <TouchableOpacity
                onPress={onBack}
                style={{ position: 'absolute', top: 50, left: 24, zIndex: 10 }}
                className="bg-black/20 p-2 rounded-full"
            >
                <X color="white" size={24} />
            </TouchableOpacity>
        </View>
    );
};
