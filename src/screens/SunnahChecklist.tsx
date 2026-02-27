import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard } from '../components/GlassCard';
import { CheckCircle2, Circle, ArrowLeft, Sun, Moon, Zap, Star, Info, Coffee } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserService } from '../services/userService';
import { DAILY_SUNNAH_ITEMS, SunnahItem } from '../constants/sunnahData';

const { width } = Dimensions.get('window');


interface SunnahChecklistProps {
    onBack: () => void;
    onUpdateXP?: (xp: number) => void;
    userId: string | null;
}

export const SunnahChecklist = ({ onBack, onUpdateXP, userId }: SunnahChecklistProps) => {
    const [completed, setCompleted] = useState<string[]>([]);

    useEffect(() => {
        const loadLocalProgress = async () => {
            try {
                const saved = await AsyncStorage.getItem('@FaithFlow:sunnah_completions');
                if (saved) {
                    const parsed = JSON.parse(saved);
                    // Filter for today's completions only
                    const today = new Date().toISOString().split('T')[0];
                    const todaysCompletions = parsed[today] || [];
                    setCompleted(todaysCompletions);
                }
            } catch (e) {
                console.error('Failed to load local sunnah progress:', e);
            }
        };
        loadLocalProgress();
    }, []);

    const toggleItem = async (id: string, xp: number) => {
        const item = DAILY_SUNNAH_ITEMS.find(i => i.id === id);
        if (!item) return;

        const isMarkingComplete = !completed.includes(id);
        const newCompleted = isMarkingComplete
            ? [...completed, id]
            : completed.filter(i => i !== id);

        try {
            setCompleted(newCompleted);
            if (isMarkingComplete && onUpdateXP) onUpdateXP(xp);

            // Save locally for Guest persistence
            const today = new Date().toISOString().split('T')[0];
            const saved = await AsyncStorage.getItem('@FaithFlow:sunnah_completions');
            const allSaved = saved ? JSON.parse(saved) : {};
            allSaved[today] = newCompleted;
            await AsyncStorage.setItem('@FaithFlow:sunnah_completions', JSON.stringify(allSaved));

            // Sync to backend if logged in
            if (userId) {
                await UserService.syncSunnahCompletion(
                    userId,
                    item.title,
                    item.category,
                    item.xp,
                    isMarkingComplete
                );
            }
        } catch (error) {
            console.error('Failed to sync Sunnah:', error);
            // Revert local state on error (optional, maybe keep local state for resilience)
        }
    };

    const progress = useMemo(() => {
        return Math.round((completed.length / DAILY_SUNNAH_ITEMS.length) * 100);
    }, [completed]);

    const categories = ['All', 'Morning', 'Prayer', 'Evening', 'General'];
    const [activeCategory, setActiveCategory] = useState('All');

    const filteredItems = useMemo(() => {
        if (activeCategory === 'All') return DAILY_SUNNAH_ITEMS;
        return DAILY_SUNNAH_ITEMS.filter(item => item.category === activeCategory);
    }, [activeCategory]);

    return (
        <View className="flex-1 bg-secondary-dark">
            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
                {/* Header Section */}
                <View className="pt-16 px-8 pb-10">
                    <View className="flex-row items-center justify-between mb-8">
                        <TouchableOpacity
                            onPress={onBack}
                            className="bg-white/10 p-3 rounded-full border border-white/10"
                        >
                            <ArrowLeft color="white" size={20} />
                        </TouchableOpacity>
                        <View className="bg-primary/20 px-4 py-1.5 rounded-full border border-primary/20 flex-row items-center">
                            <Zap color="#F59E0B" size={14} fill="#F59E0B" />
                            <Text className="text-primary text-[10px] font-bold ml-2 uppercase tracking-widest">Active Path</Text>
                        </View>
                    </View>

                    <MotiView
                        from={{ opacity: 0, translateY: -10 }}
                        animate={{ opacity: 1, translateY: 0 }}
                    >
                        <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-3xl">
                            Daily <Text className="text-primary italic">Sunnah</Text>
                        </Text>
                        <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/40 text-sm mt-1">
                            Revive the Prophetic lifestyle, one small act at a time.
                        </Text>
                    </MotiView>

                    {/* Progress Bar */}
                    <MotiView
                        from={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 300 }}
                        className="mt-8"
                    >
                        <GlassCard className="p-6 border-white/5 bg-white/5">
                            <View className="flex-row justify-between items-end mb-4">
                                <View>
                                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-2xl">{progress}%</Text>
                                    <Text className="text-white/40 text-[10px] uppercase font-bold tracking-widest">Daily Alignment</Text>
                                </View>
                                <View className="items-end">
                                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-primary text-xl">+{completed.length * 25} XP</Text>
                                    <Text className="text-white/20 text-[8px] uppercase font-bold">Earned Today</Text>
                                </View>
                            </View>
                            <View className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                                <MotiView
                                    animate={{ width: `${progress}%` }}
                                    transition={{ type: 'spring' }}
                                    className="h-full bg-primary"
                                />
                            </View>
                        </GlassCard>
                    </MotiView>
                </View>

                {/* Category Filter */}
                <View className="px-8 mb-6">
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="space-x-3">
                        {categories.map(cat => (
                            <TouchableOpacity
                                key={cat}
                                onPress={() => setActiveCategory(cat)}
                                className={`px-6 py-2 rounded-full border ${activeCategory === cat ? 'bg-primary border-primary' : 'bg-white/5 border-white/10'
                                    }`}
                            >
                                <Text className={`text-[10px] font-bold uppercase tracking-widest ${activeCategory === cat ? 'text-white' : 'text-white/40'
                                    }`}>{cat}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Checklist */}
                <View className="px-8 pb-32">
                    <View className="space-y-3">
                        {filteredItems.map((item, index) => (
                            <MotiView
                                key={item.id}
                                from={{ opacity: 0, translateX: -20 }}
                                animate={{ opacity: 1, translateX: 0 }}
                                transition={{ delay: 400 + (index * 50) }}
                            >
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    onPress={() => toggleItem(item.id, item.xp)}
                                >
                                    <GlassCard className={`p-5 flex-row items-center space-x-4 border-white/5 ${completed.includes(item.id) ? 'bg-primary/10 border-primary/20' : 'bg-white/5'
                                        }`}>
                                        <View>
                                            {completed.includes(item.id) ? (
                                                <CheckCircle2 color="#F59E0B" size={24} fill="#F59E0B20" />
                                            ) : (
                                                <Circle color="rgba(255,255,255,0.2)" size={24} />
                                            )}
                                        </View>
                                        <View className="flex-1">
                                            <Text
                                                style={{
                                                    fontFamily: 'Outfit-Bold',
                                                    textDecorationLine: completed.includes(item.id) ? 'line-through' : 'none',
                                                    opacity: completed.includes(item.id) ? 0.4 : 1
                                                }}
                                                className="text-white text-base"
                                            >
                                                {item.title}
                                            </Text>
                                            <View className="flex-row items-center mt-1 space-x-3">
                                                <View className="flex-row items-center space-x-1">
                                                    {item.category === 'Morning' && <Sun color="#F59E0B" size={10} />}
                                                    {item.category === 'Evening' && <Moon color="#6366F1" size={10} />}
                                                    {item.category === 'Prayer' && <Star color="#10B981" size={10} />}
                                                    {item.category === 'General' && <Coffee color="#94A3B8" size={10} />}
                                                    <Text className="text-white/20 text-[9px] font-bold uppercase">{item.category}</Text>
                                                </View>
                                            </View>
                                        </View>
                                        <View className="items-end">
                                            <Text className={`text-[10px] font-bold ${completed.includes(item.id) ? 'text-primary' : 'text-white/20'}`}>+{item.xp} XP</Text>
                                        </View>
                                    </GlassCard>
                                </TouchableOpacity>
                            </MotiView>
                        ))}
                    </View>
                </View>
            </ScrollView>

            {/* Quote Sticky */}
            <View className="absolute bottom-8 left-8 right-8">
                <GlassCard className="p-5 border-white/10 bg-[#020617D0] flex-row items-center space-x-4">
                    <View className="bg-white/5 p-3 rounded-2xl">
                        <Info color="#F59E0B" size={20} />
                    </View>
                    <View className="flex-1">
                        <Text className="text-white/60 text-[10px] italic leading-4">
                            "Whoever revives my Sunnah has loved me, and whoever loves me will be with me in Paradise."
                        </Text>
                    </View>
                </GlassCard>
            </View>
        </View>
    );
};
