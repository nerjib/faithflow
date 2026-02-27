import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import RevenueCatUI from 'react-native-purchases-ui';
import { X } from 'lucide-react-native';

interface CustomerCenterScreenProps {
    onBack: () => void;
}

export const CustomerCenterScreen = ({ onBack }: CustomerCenterScreenProps) => {
    return (
        <View className="flex-1 bg-secondary-dark">
            {/* Header with Back Button */}
            <View className="pt-12 px-6 pb-4 flex-row items-center border-b border-white/5">
                <TouchableOpacity
                    onPress={onBack}
                    className="p-2 bg-white/5 rounded-full"
                >
                    <X color="white" size={24} />
                </TouchableOpacity>
                <Text style={{ fontFamily: 'Outfit-Bold' }} className="ml-4 text-white text-xl">
                    Account & Subscriptions
                </Text>
            </View>

            {/* RevenueCat Customer Center View */}
            <RevenueCatUI.CustomerCenterView
                onDismiss={onBack}
            />
        </View>
    );
};
