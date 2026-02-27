import React from 'react';
import { TouchableOpacity, Text, TouchableOpacityProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView } from 'moti';

interface PrimaryButtonProps extends TouchableOpacityProps {
    label: string;
    icon?: React.ReactNode;
}

export const PrimaryButton = ({ label, icon, ...props }: PrimaryButtonProps) => {
    return (
        <TouchableOpacity activeOpacity={0.8} {...props}>
            <MotiView
                from={{ scale: 1 }}
                animate={{ scale: 1 }}
                className="rounded-2xl overflow-hidden"
            >
                <LinearGradient
                    colors={['#F59E0B', '#D97706']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    className="py-4 px-8 flex-row items-center justify-center space-x-3"
                >
                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-lg">
                        {label}
                    </Text>
                    {icon}
                </LinearGradient>
            </MotiView>
        </TouchableOpacity>
    );
};
