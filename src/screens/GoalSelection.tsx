import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { MotiView, MotiText } from 'moti';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { Sparkles, Heart, Zap, BookOpen, Check } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const GOALS = [
    {
        id: 'spiritual',
        title: 'Spiritual Growth',
        description: 'Deepen your connection through daily Sunnah and prayers.',
        icon: Sparkles,
        color: '#F59E0B',
    },
    {
        id: 'health',
        title: 'Health & Vitality',
        description: 'Optimize your physical wellbeing for acts of worship.',
        icon: Heart,
        color: '#10B981',
    },
    {
        id: 'productivity',
        title: 'Mindful Productivity',
        description: 'Master your time using Islamic principles of Barakah.',
        icon: Zap,
        color: '#6366F1',
    },
    {
        id: 'learning',
        title: 'Continuous Learning',
        description: 'Engage with the Quran and Hadith in bite-sized sessions.',
        icon: BookOpen,
        color: '#EC4899',
    },
];

interface GoalSelectionProps {
    onNext: (selectedGoals: string[]) => void;
}

export const GoalSelection = ({ onNext }: GoalSelectionProps) => {
    const [selected, setSelected] = useState<string[]>([]);

    const toggleGoal = (id: string) => {
        setSelected(prev =>
            prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
        );
    };

    return (
        <View className="flex-1 px-6 pt-12 pb-10">
            <MotiView
                from={{ opacity: 0, translateY: -20 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: 'spring' }}
                className="mb-8"
            >
                <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-3xl">
                    What are your{"\n"}
                    <Text className="text-primary italic">Soul Goals?</Text>
                </Text>
                <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/50 text-base mt-2">
                    Select at least one area you'd like to focus on first.
                </Text>
            </MotiView>

            <ScrollView showsVerticalScrollIndicator={false} className="flex-1 h-full">
                <View className="flex-row flex-wrap justify-between">
                    {GOALS.map((goal, index) => {
                        const isSelected = selected.includes(goal.id);
                        const Icon = goal.icon;

                        return (
                            <TouchableOpacity
                                key={goal.id}
                                onPress={() => toggleGoal(goal.id)}
                                activeOpacity={0.9}
                                style={{ width: (width - 60) / 2 }}
                                className="mb-4"
                            >
                                <MotiView
                                    from={{ opacity: 0, scale: 0.9, translateY: 20 }}
                                    animate={{ opacity: 1, scale: 1, translateY: 0 }}
                                    transition={{ type: 'spring', delay: index * 100 }}
                                    className={`rounded-3xl border-2 p-5 h-48 justify-between ${isSelected ? 'bg-white/10 border-primary' : 'bg-white/5 border-white/10'
                                        }`}
                                >
                                    <View
                                        style={{ backgroundColor: isSelected ? goal.color : '#334155' }}
                                        className="w-10 h-10 rounded-xl items-center justify-center"
                                    >
                                        <Icon color="white" size={20} />
                                    </View>

                                    <View>
                                        <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-lg">
                                            {goal.title}
                                        </Text>
                                        <Text
                                            style={{ fontFamily: 'Inter-Regular' }}
                                            className="text-white/40 text-xs mt-1"
                                            numberOfLines={2}
                                        >
                                            {goal.description}
                                        </Text>
                                    </View>

                                    {isSelected && (
                                        <MotiView
                                            from={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            className="absolute top-4 right-4 bg-primary rounded-full p-1"
                                        >
                                            <Check color="white" size={12} strokeWidth={3} />
                                        </MotiView>
                                    )}
                                </MotiView>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </ScrollView>

            <MotiView
                from={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', delay: 600 }}
                className="mt-6"
            >
                <PrimaryButton
                    label="Next Step"
                    disabled={selected.length === 0}
                    onPress={() => onNext(selected)}
                    style={{ opacity: selected.length === 0 ? 0.5 : 1 }}
                />
            </MotiView>
        </View>
    );
};
