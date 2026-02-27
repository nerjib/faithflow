import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, TouchableOpacity, Dimensions, Platform } from 'react-native';
import { MotiView, AnimatePresence } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { ArrowLeft, RotateCcw, Target, ChevronRight, Sparkles } from 'lucide-react-native';
import { GlassCard } from '../components/GlassCard';

const { width } = Dimensions.get('window');

interface DhikrCounterProps {
    onBack: () => void;
    onUpdateXP?: (xp: number) => void;
}

export const DhikrCounter = ({ onBack, onUpdateXP }: DhikrCounterProps) => {
    const [count, setCount] = useState(0);
    const [target, setTarget] = useState<33 | 99 | '∞'>(33);
    const [sessionXP, setSessionXP] = useState(0);

    const triggerHaptic = (type: 'light' | 'impact' = 'light') => {
        if (Platform.OS !== 'web') {
            if (type === 'light') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
    };

    const handleIncrement = () => {
        const nextCount = count + 1;
        setCount(nextCount);

        // Every 33, trigger a stronger haptic
        if (nextCount % 33 === 0) {
            triggerHaptic('impact');
            setSessionXP(prev => prev + 10);
            if (onUpdateXP) onUpdateXP(10);
        } else {
            triggerHaptic('light');
        }
    };

    const resetCount = () => {
        setCount(0);
        triggerHaptic('light');
    };

    return (
        <View className="flex-1 bg-secondary-dark">
            <LinearGradient
                colors={['#1E293B', '#020617']}
                className="absolute inset-0"
            />

            {/* Header */}
            <View className="pt-16 px-8 flex-row items-center justify-between">
                <TouchableOpacity
                    onPress={onBack}
                    className="bg-white/10 p-3 rounded-full border border-white/10"
                >
                    <ArrowLeft color="white" size={20} />
                </TouchableOpacity>
                <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-xl">Tasbih</Text>
                <View className="w-10" />
            </View>

            <View className="flex-1 items-center justify-center px-8">
                {/* Target Selector */}
                <View className="flex-row space-x-4 mb-12">
                    {[33, 99, '∞'].map((t) => (
                        <TouchableOpacity
                            key={t.toString()}
                            onPress={() => {
                                setTarget(t as any);
                                triggerHaptic();
                            }}
                            className={`px-6 py-2 rounded-full border ${target === t ? 'bg-primary border-primary' : 'bg-white/5 border-white/10'
                                }`}
                        >
                            <Text className={`font-bold ${target === t ? 'text-white' : 'text-white/40'}`}>
                                {t}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Counter UI */}
                <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={handleIncrement}
                    className="items-center justify-center"
                >
                    <MotiView
                        animate={{ scale: [1, 1.05, 1] }}
                        transition={{ type: 'spring', damping: 10 }}
                        className="w-72 h-72 rounded-full items-center justify-center"
                    >
                        <GlassCard
                            className="w-full h-full rounded-full border-primary/20 bg-primary/5 items-center justify-center relative overflow-hidden"
                            style={{ borderRadius: 150 }}
                        >
                            <LinearGradient
                                colors={['rgba(245, 158, 11, 0.1)', 'transparent']}
                                className="absolute inset-0"
                            />

                            <AnimatePresence>
                                <MotiText
                                    key={count}
                                    from={{ opacity: 0, scale: 0.8, translateY: -20 }}
                                    animate={{ opacity: 1, scale: 1, translateY: 0 }}
                                    exit={{ opacity: 0, scale: 1.2, translateY: 20 }}
                                    style={{ fontFamily: 'Outfit-Bold' }}
                                    className="text-white text-8xl"
                                >
                                    {count}
                                </MotiText>
                            </AnimatePresence>

                            <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/40 text-sm mt-4 uppercase tracking-[4px]">
                                Subhanallah
                            </Text>
                        </GlassCard>
                    </MotiView>
                </TouchableOpacity>

                {/* Action Buttons */}
                <View className="flex-row items-center space-x-8 mt-16">
                    <TouchableOpacity
                        onPress={resetCount}
                        className="items-center"
                    >
                        <View className="bg-white/5 p-4 rounded-full border border-white/10 mb-2">
                            <RotateCcw color="#F43F5E" size={24} />
                        </View>
                        <Text className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Reset</Text>
                    </TouchableOpacity>

                    <MotiView className="items-center">
                        <View className="bg-primary/20 p-4 rounded-full border border-primary/20 mb-2">
                            <Sparkles color="#F59E0B" size={24} />
                        </View>
                        <Text className="text-primary text-[10px] font-bold uppercase tracking-widest">+{sessionXP} XP</Text>
                    </MotiView>
                </View>
            </View>

            {/* Footer Info */}
            <View className="px-8 pb-12 items-center">
                <GlassCard className="p-4 border-white/5 bg-white/5 flex-row items-center space-x-3">
                    <Target color="#F59E0B" size={16} />
                    <Text className="text-white/40 text-xs">Tap anywhere on the circle to count</Text>
                </GlassCard>
            </View>
        </View>
    );
};

// Re-import MotiText specifically since it was used in previous screens
const MotiText = require('moti').MotiText;
