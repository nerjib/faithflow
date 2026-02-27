import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { MotiView } from 'moti';
import { PrimaryButton } from '../components/PrimaryButton';
import { UserCheck, Shield, Zap, MessageSquare } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const COACHES = [
    {
        id: 'wise',
        name: 'Al-Hakim',
        role: 'The Wise One',
        description: 'Calm and reflective. Focuses on the spiritual depth of every habit.',
        icon: Shield,
        color: '#059669',
    },
    {
        id: 'motivator',
        name: 'The Driver',
        role: 'High Energy',
        description: 'Direct and energetic. Built for those who need an extra push.',
        icon: Zap,
        color: '#F59E0B',
    },
    {
        id: 'minimalist',
        name: 'The Sage',
        role: 'Minimalist',
        description: 'Concise and quiet. Only intervenes when absolutely necessary.',
        icon: MessageSquare,
        color: '#6366F1',
    },
];

interface AICoachSetupProps {
    onComplete: (coach: string) => void;
}

export const AICoachSetup = ({ onComplete }: AICoachSetupProps) => {
    const [selected, setSelected] = useState('wise');

    return (
        <View className="flex-1 px-8 pt-12 pb-10 justify-between">
            <MotiView
                from={{ opacity: 0, translateY: -20 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: 'spring' }}
            >
                <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-3xl">
                    Choose Your{"\n"}
                    <Text className="text-primary italic">AI Architect</Text>
                </Text>
                <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/50 text-base mt-2">
                    Select the persona that best fits your journaling and habit style.
                </Text>
            </MotiView>

            <View className="space-y-4">
                {COACHES.map((coach, index) => {
                    const isSelected = selected === coach.id;
                    const Icon = coach.icon;

                    return (
                        <TouchableOpacity
                            key={coach.id}
                            onPress={() => setSelected(coach.id)}
                            activeOpacity={0.9}
                        >
                            <MotiView
                                from={{ opacity: 0, scale: 0.9, translateY: 20 }}
                                animate={{ opacity: 1, scale: 1, translateY: 0 }}
                                transition={{ type: 'spring', delay: index * 100 }}
                                className={`rounded-3xl border-2 p-5 flex-row items-center space-x-4 ${isSelected ? 'bg-white/10 border-primary' : 'bg-white/5 border-white/10'
                                    }`}
                            >
                                <View
                                    style={{ backgroundColor: isSelected ? coach.color : '#334155' }}
                                    className="w-14 h-14 rounded-2xl items-center justify-center"
                                >
                                    <Icon color="white" size={28} />
                                </View>

                                <View className="flex-1">
                                    <View className="flex-row items-center justify-between">
                                        <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-lg">
                                            {coach.name}
                                        </Text>
                                        <Text
                                            style={{ fontFamily: 'Inter-Regular' }}
                                            className="text-primary/60 text-[10px] uppercase tracking-widest font-bold"
                                        >
                                            {coach.role}
                                        </Text>
                                    </View>
                                    <Text
                                        style={{ fontFamily: 'Inter-Regular' }}
                                        className="text-white/40 text-xs mt-1 leading-4"
                                    >
                                        {coach.description}
                                    </Text>
                                </View>
                            </MotiView>
                        </TouchableOpacity>
                    );
                })}
            </View>

            <MotiView
                from={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', delay: 500 }}
            >
                <PrimaryButton
                    label="Finalize Setup"
                    onPress={() => onComplete(selected)}
                    icon={<UserCheck color="white" size={20} />}
                />
                <Text
                    style={{ fontFamily: 'Inter-Regular' }}
                    className="text-white/30 text-center text-xs mt-6"
                >
                    You can change your coach persona anytime in settings.
                </Text>
            </MotiView>
        </View>
    );
};
