import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Dimensions, ActivityIndicator, Image } from 'react-native';
import { MotiView, MotiText, AnimatePresence } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard } from '../components/GlassCard';
import { Compass, Clock, Zap, Target, ChevronRight, Moon, Sun, BookOpen, MapPin, Flame, Star, Smile, Frown, Meh, Heart, Coffee, Sparkles, RotateCcw, Users } from 'lucide-react-native';
import { usePrayerData } from '../hooks/usePrayerData';
import { formatTime, getMinutesBetween } from '../utils/time';
import { requestNotificationPermissions, schedulePrayerNotification } from '../services/notificationService';
import { UserService } from '../services/userService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSunnahOfTheWeek } from '../hooks/useSunnahOfTheWeek';

const { width } = Dimensions.get('window');

const PRAYER_NAMES = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

interface DashboardProps {
    onOpenReflection: () => void;
    onOpenVault: () => void;
    onOpenQibla: () => void;
    onOpenBarakah: () => void;
    onOpenSunnah: () => void;
    onOpenDhikr: () => void;
    coachName: string;
    userXP: number;
    userId: string | null;
    onOpenAuth: () => void;
    onUpdateXP: (amount: number) => void;
}

export const Dashboard = ({ onOpenReflection, onOpenVault, onOpenQibla, onOpenBarakah, onOpenSunnah, onOpenDhikr, onOpenAuth, onUpdateXP, coachName, userXP, userId }: DashboardProps) => {
    const { timings, location, loading } = usePrayerData();
    const [currentTime, setCurrentTime] = useState(formatTime(new Date()));
    const [scheduledAlerts, setScheduledAlerts] = useState<string[]>([]);
    const [soulState, setSoulState] = useState<string | null>(null);
    const [streak, setStreak] = useState<boolean[]>(Array(7).fill(false));
    const weeklySunnah = useSunnahOfTheWeek();
    const [weeklyCompleted, setWeeklyCompleted] = useState(false);

    useEffect(() => {
        const fetchStreak = async () => {
            if (userId) {
                try {
                    const data = await UserService.getSunnahStreak(userId);
                    setStreak(data);
                } catch (e) {
                    console.error('Failed to fetch streak:', e);
                }
            } else {
                // Load Guest streak from local storage
                try {
                    const saved = await AsyncStorage.getItem('@FaithFlow:sunnah_completions');
                    if (saved) {
                        const parsed = JSON.parse(saved);
                        const today = new Date();
                        const localStreak = Array.from({ length: 7 }).map((_, i) => {
                            const date = new Date();
                            date.setDate(today.getDate() - (6 - i));
                            const dateString = date.toISOString().split('T')[0];
                            return parsed[dateString] && parsed[dateString].length > 0;
                        });
                        setStreak(localStreak);
                    }
                } catch (e) {
                    console.error('Failed to load local guest streak:', e);
                }
            }
        };
        fetchStreak();

        const checkWeeklyCompletion = async () => {
            const saved = await AsyncStorage.getItem('@FaithFlow:weekly_completion');
            if (saved) {
                const parsed = JSON.parse(saved);
                const today = new Date();
                const startOfYear = new Date(today.getFullYear(), 0, 1);
                const diff = today.getTime() - startOfYear.getTime();
                const oneWeek = 1000 * 60 * 60 * 24 * 7;
                const weekNumber = Math.floor(diff / oneWeek);

                if (parsed.weekNumber === weekNumber && parsed.completed) {
                    setWeeklyCompleted(true);
                }
            }
        };
        checkWeeklyCompletion();
    }, [userId]);

    const soulStates = [
        { id: 'peaceful', label: 'Peaceful', icon: <Smile color="#10B981" size={20} />, nugget: '“Verily, in the remembrance of Allah do hearts find rest.” (13:28)' },
        { id: 'grateful', label: 'Grateful', icon: <Heart color="#F43F5E" size={20} />, nugget: '“If you are grateful, I will surely increase you.” (14:7)' },
        { id: 'anxious', label: 'Anxious', icon: <Meh color="#F59E0B" size={20} />, nugget: '“Allah does not burden a soul beyond that it can bear.” (2:286)' },
        { id: 'tired', label: 'Seeking Strength', icon: <Coffee color="#6366F1" size={20} />, nugget: '“Seek help through patience and prayer.” (2:45)' },
    ];

    const weeklyStreak = useMemo(() => {
        const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
        const today = new Date();

        // Generate last 7 days relative to today
        return Array.from({ length: 7 }).map((_, i) => {
            const date = new Date();
            date.setDate(today.getDate() - (6 - i));
            const dayName = days[date.getDay()];
            const isToday = i === 6;
            const isCompleted = streak[i];

            return { dayName, isToday, isCompleted };
        });
    }, [streak]);

    const handleToggleWeekly = async () => {
        if (!weeklySunnah) return;
        const isMarkingComplete = !weeklyCompleted;
        setWeeklyCompleted(isMarkingComplete);

        try {
            if (isMarkingComplete) {
                onUpdateXP(weeklySunnah.xp);
            }

            const today = new Date();
            const startOfYear = new Date(today.getFullYear(), 0, 1);
            const diff = today.getTime() - startOfYear.getTime();
            const oneWeek = 1000 * 60 * 60 * 24 * 7;
            const weekNumber = Math.floor(diff / oneWeek);

            await AsyncStorage.setItem('@FaithFlow:weekly_completion', JSON.stringify({
                weekNumber,
                completed: isMarkingComplete
            }));

            // Trigger refresh or update state if needed
        } catch (e) {
            console.error('Failed to update weekly Sunnah:', e);
            setWeeklyCompleted(!isMarkingComplete);
        }
    };

    const handleSetAlert = async (name: string, time: string) => {
        const granted = await requestNotificationPermissions();
        if (granted) {
            await schedulePrayerNotification(name, time);
            setScheduledAlerts(prev => [...new Set([...prev, name])]);
            // In a real app, you'd show a toast here
            console.log(`Alert set for ${name} at ${time}`);
        }
    };

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(formatTime(new Date()));
        }, 60000);
        return () => clearInterval(timer);
    }, []);

    const nextPrayerInfo = useMemo(() => {
        if (!timings) return null;
        const now = new Date();
        const nowStr = formatTime(now);

        for (const name of PRAYER_NAMES) {
            const pTime = timings[name as keyof typeof timings];
            if (getMinutesBetween(nowStr, pTime) > 0) {
                return { name, time: pTime, diff: getMinutesBetween(nowStr, pTime) };
            }
        }
        // If all passed, next is Fajr tomorrow
        return { name: 'Fajr', time: timings.Fajr, diff: 0, isTomorrow: true };
    }, [timings, currentTime]);

    const currentTheme = useMemo(() => {
        const hour = new Date().getHours();
        if (hour < 6) return { colors: ['#1E1B4B', '#020617'], greeting: 'Salam, Night Wanderer' };
        if (hour < 12) return { colors: ['#B45309', '#78350F'], greeting: 'Good Morning, Faithful' };
        if (hour < 18) return { colors: ['#F59E0B', '#B45309'], greeting: 'Barakah in your day' };
        return { colors: ['#1E293B', '#020617'], greeting: 'Peaceful Evening' };
    }, [currentTime]);

    if (loading) {
        return (
            <View className="flex-1 bg-secondary-dark items-center justify-center">
                <MotiView
                    from={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ loop: true, type: 'timing', duration: 1500 }}
                >
                    <Compass color="#F59E0B" size={48} />
                </MotiView>
                <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/40 mt-4 tracking-widest uppercase text-xs">
                    Aligning with the Heavens...
                </Text>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-secondary-dark">
            <ScrollView
                showsVerticalScrollIndicator={false}
                className="flex-1"
                contentContainerStyle={{ paddingBottom: 120 }}
            >
                {/* Dynamic Gradient Header */}
                <View className="h-[450px] absolute top-0 left-0 right-0 overflow-hidden">
                    <LinearGradient
                        colors={currentTheme.colors as any}
                        style={{ flex: 1, opacity: 0.8 }}
                    />
                    <MotiView
                        from={{ opacity: 0, scale: 1.5 }}
                        animate={{ opacity: 0.1, scale: 1 }}
                        transition={{ duration: 3000 }}
                        style={{ position: 'absolute', top: 50, right: -50 }}
                    >
                        <Sun color="white" size={300} strokeWidth={0.5} />
                    </MotiView>
                </View>

                <View className="pt-16 pb-8 px-8">
                    {/* Top Bar */}
                    <View className="flex-row items-center justify-between">
                        <View>
                            <View className="flex-row items-center space-x-1">
                                <MapPin color="rgba(255,255,255,0.4)" size={12} />
                                <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/40 text-xs">
                                    {location || 'Syncing Location...'}
                                </Text>
                            </View>
                            <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-2xl mt-1">
                                {currentTheme.greeting}
                            </Text>
                        </View>
                        <View className="flex-row items-center space-x-3">
                            <View className="bg-primary/20 flex-row items-center px-3 py-2 rounded-2xl border border-primary/20">
                                <Zap color="#F59E0B" size={14} fill="#F59E0B" />
                                <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-primary text-xs ml-1">{userXP.toLocaleString()}</Text>
                            </View>
                            <TouchableOpacity
                                onPress={onOpenQibla}
                                className="bg-white/10 p-1 rounded-full border border-white/20 overflow-hidden"
                            >
                                <Image
                                    source={require('../../assets/logo.png')}
                                    style={{ width: 42, height: 42 }}
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Join Community CTA for Guests */}
                    <AnimatePresence>
                        {!userId && (
                            <MotiView
                                from={{ opacity: 0, scale: 0.9, translateY: -10 }}
                                animate={{ opacity: 1, scale: 1, translateY: 0 }}
                                exit={{ opacity: 0, scale: 0.9, translateY: -10 }}
                                className="mt-4"
                            >
                                <TouchableOpacity activeOpacity={0.9} onPress={onOpenAuth}>
                                    <GlassCard className="p-4 border-primary/40 bg-primary/10 flex-row items-center justify-between shadow-xl">
                                        <View className="flex-row items-center flex-1">
                                            <View className="bg-primary/20 p-2 rounded-xl mr-3">
                                                <Users color="#F59E0B" size={16} />
                                            </View>
                                            <View className="flex-1">
                                                <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-sm">Join the Community</Text>
                                                <Text className="text-white/40 text-[9px] mt-0.5 leading-3">Signup to sync your spiritual journey across devices.</Text>
                                            </View>
                                        </View>
                                        <ChevronRight color="rgba(255,255,255,0.4)" size={16} />
                                    </GlassCard>
                                </TouchableOpacity>
                            </MotiView>
                        )}
                    </AnimatePresence>

                    {/* Soul State Tracker */}
                    <MotiView
                        from={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 200 }}
                        className="mb-8"
                    >
                        <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-lg mb-4">How is your Soul?</Text>
                        <View className="flex-row justify-between mb-4">
                            {soulStates.map((state) => (
                                <TouchableOpacity
                                    key={state.id}
                                    onPress={() => setSoulState(state.id === soulState ? null : state.id)}
                                    className={`items-center flex-1 mx-1 p-3 rounded-2xl border ${soulState === state.id ? 'bg-primary/20 border-primary' : 'bg-white/5 border-white/5'
                                        }`}
                                >
                                    {state.icon}
                                    <Text className={`text-[8px] mt-2 font-bold uppercase tracking-tighter ${soulState === state.id ? 'text-white' : 'text-white/40'
                                        }`}>
                                        {state.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <AnimatePresence>
                            {soulState && (
                                <MotiView
                                    from={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="overflow-hidden"
                                >
                                    <GlassCard className="p-4 border-primary/20 bg-primary/5 mt-2">
                                        <View className="flex-row items-center space-x-3">
                                            <Sparkles color="#F59E0B" size={14} />
                                            <Text className="text-primary text-[10px] font-bold uppercase tracking-widest">Counsel from {coachName}</Text>
                                        </View>
                                        <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/80 text-xs mt-2 italic leading-5">
                                            {soulStates.find(s => s.id === soulState)?.nugget}
                                        </Text>
                                    </GlassCard>
                                </MotiView>
                            )}
                        </AnimatePresence>
                    </MotiView>

                    {/* Next Prayer Focal Card */}
                    {nextPrayerInfo && (
                        <MotiView
                            from={{ opacity: 0, translateY: 30 }}
                            animate={{ opacity: 1, translateY: 0 }}
                            transition={{ type: 'spring', delay: 300 }}
                            className="mt-10"
                        >
                            <GlassCard className="p-8 border-white/20">
                                <View className="flex-row justify-between items-center">
                                    <View>
                                        <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/50 text-xs uppercase tracking-widest font-bold">
                                            Next Prayer
                                        </Text>
                                        <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-5xl mt-2">
                                            {nextPrayerInfo.name}
                                        </Text>
                                        <Text style={{ fontFamily: 'Inter-Regular' }} className="text-primary text-xl mt-1">
                                            {nextPrayerInfo.time}
                                        </Text>
                                    </View>
                                    <View className="bg-primary/20 p-5 rounded-full border border-primary/20">
                                        <Clock color="#F59E0B" size={40} strokeWidth={1.5} />
                                    </View>
                                </View>

                                <View className="mt-8 flex-row items-center justify-between">
                                    <View className="flex-row items-center space-x-2">
                                        <View className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                                        <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/60 text-sm">
                                            {nextPrayerInfo.diff > 60
                                                ? `${Math.floor(nextPrayerInfo.diff / 60)}h ${nextPrayerInfo.diff % 60}m left`
                                                : `${nextPrayerInfo.diff} minutes left`}
                                        </Text>
                                    </View>
                                    <TouchableOpacity
                                        onPress={() => handleSetAlert(nextPrayerInfo.name, nextPrayerInfo.time)}
                                        className={`px-4 py-2 rounded-full border ${scheduledAlerts.includes(nextPrayerInfo.name)
                                            ? 'bg-primary/40 border-primary'
                                            : 'bg-white/10 border-white/10'
                                            }`}
                                    >
                                        <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white text-xs">
                                            {scheduledAlerts.includes(nextPrayerInfo.name) ? 'Alert Active' : 'Set Alert'}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </GlassCard>
                        </MotiView>
                    )}
                    {/* Sunnah Streak Gamification */}
                    <MotiView
                        from={{ opacity: 0, translateY: 30 }}
                        animate={{ opacity: 1, translateY: 0 }}
                        transition={{ type: 'spring', delay: 400 }}
                        className="mt-6"
                    >
                        <GlassCard className="p-6 border-orange-500/20 bg-orange-500/5">
                            <View className="flex-row items-center justify-between">
                                <View className="flex-row items-center space-x-3">
                                    <View className="bg-orange-500/20 p-2 rounded-lg">
                                        <Flame color="#F97316" size={20} fill="#F97316" />
                                    </View>
                                    <View>
                                        <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-lg">
                                            7 Day Sunnah Streak
                                        </Text>
                                        <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/40 text-[10px] uppercase tracking-tighter">
                                            You're in the top 5% this week
                                        </Text>
                                    </View>
                                </View>
                                <View className="items-end">
                                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-orange-500 text-xl">+450</Text>
                                    <Text className="text-white/20 text-[8px] uppercase font-bold">XP earned</Text>
                                </View>
                            </View>

                            {/* Streak Dots */}
                            <View className="flex-row justify-between mt-6">
                                {weeklyStreak.map((day, i) => (
                                    <View key={i} className="items-center space-y-2">
                                        <View className={`w-8 h-8 rounded-full items-center justify-center border ${day.isCompleted ? 'bg-orange-500/20 border-orange-500/50' : 'bg-white/5 border-white/10'
                                            } ${day.isToday ? 'border-primary' : ''}`}>
                                            {day.isCompleted ? (
                                                <Flame color="#F97316" size={14} fill="#F97316" />
                                            ) : (
                                                <Text className={`text-[10px] font-bold ${day.isToday ? 'text-primary' : 'text-white/20'}`}>
                                                    {day.dayName}
                                                </Text>
                                            )}
                                        </View>
                                        <View className={`h-1 w-4 rounded-full ${day.isCompleted ? 'bg-orange-500' : 'bg-white/10'}`} />
                                    </View>
                                ))}
                            </View>
                        </GlassCard>
                    </MotiView>
                </View>

                {/* AI Habit Section Refinement */}
                <View className="px-8 mt-4">
                    <View className="flex-row items-center justify-between mb-4">
                        <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-xl">
                            AI Habit Architect
                        </Text>
                        <View className="bg-indigo-500/20 px-2 py-1 rounded-md">
                            <Text className="text-indigo-400 text-[10px] uppercase font-bold tracking-tighter">Premium</Text>
                        </View>
                    </View>

                    <TouchableOpacity activeOpacity={0.9} onPress={onOpenReflection}>
                        <GlassCard className="p-0 overflow-hidden relative">
                            <View className="flex-row p-6 items-center space-x-4">
                                <MotiView
                                    animate={{ scale: [1, 1.1, 1] }}
                                    transition={{ loop: true, duration: 2000 }}
                                    className="bg-primary p-4 rounded-2xl shadow-lg"
                                >
                                    <Zap color="white" size={24} />
                                </MotiView>
                                <View className="flex-1">
                                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-lg">
                                        Deep Gratitude Cycle
                                    </Text>
                                    <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/50 text-xs mt-1 leading-5">
                                        Your coach <Text className="text-primary">{coachName}</Text> suggests 3 minutes of Dhikr post-{nextPrayerInfo?.name}.
                                    </Text>
                                </View>
                                <ChevronRight color="rgba(255,255,255,0.2)" size={24} />
                            </View>
                            <LinearGradient
                                colors={['rgba(245, 158, 11, 0.2)', 'transparent']}
                                className="h-1 absolute bottom-0 left-0 right-0"
                            />
                        </GlassCard>
                    </TouchableOpacity>
                </View>

                {/* Sunnah of the Week Card */}
                {weeklySunnah && (
                    <View className="px-8 mt-12">
                        <View className="flex-row items-center justify-between mb-4">
                            <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-xl">
                                Sunnah of the Week
                            </Text>
                            <View className="bg-primary/20 px-2 py-1 rounded-md">
                                <Text className="text-primary text-[10px] font-bold uppercase tracking-widest">Featured</Text>
                            </View>
                        </View>

                        <GlassCard className={`p-6 border-primary/30 ${weeklyCompleted ? 'bg-primary/10' : 'bg-primary/5'}`}>
                            <View className="flex-row items-center justify-between mb-4">
                                <View className="flex-row items-center space-x-3">
                                    <View className="bg-primary/20 p-2.5 rounded-xl">
                                        <Star color="#F59E0B" size={20} fill={weeklyCompleted ? "#F59E0B" : "transparent"} />
                                    </View>
                                    <View>
                                        <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-lg">
                                            {weeklySunnah.title}
                                        </Text>
                                        <Text className="text-white/40 text-[10px] uppercase font-bold tracking-widest">Weekly Challenge</Text>
                                    </View>
                                </View>
                                <TouchableOpacity
                                    onPress={handleToggleWeekly}
                                    className={`px-4 py-2 rounded-xl border ${weeklyCompleted ? 'bg-primary border-primary' : 'bg-white/10 border-white/20'}`}
                                >
                                    <Text className="text-white text-xs font-bold">
                                        {weeklyCompleted ? 'Completed' : `+${weeklySunnah.xp} XP`}
                                    </Text>
                                </TouchableOpacity>
                            </View>

                            <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/70 text-sm leading-6 mb-4">
                                {weeklySunnah.description}
                            </Text>

                            {weeklySunnah.hadith && (
                                <View className="bg-white/5 p-4 rounded-xl border border-white/5">
                                    <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/40 text-[11px] italic leading-5">
                                        {weeklySunnah.hadith}
                                    </Text>
                                </View>
                            )}
                        </GlassCard>
                    </View>
                )}

                {/* Sunnah Path Section */}
                <View className="px-8 mt-12">
                    <View className="flex-row items-center justify-between mb-4">
                        <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-xl">Sunnah Path</Text>
                        <TouchableOpacity onPress={onOpenSunnah}>
                            <Text className="text-primary text-xs font-bold">View All</Text>
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity activeOpacity={0.9} onPress={onOpenSunnah}>
                        <GlassCard className="p-6 border-primary/20 bg-primary/5">
                            <View className="flex-row items-center space-x-4">
                                <View className="bg-primary/20 p-3 rounded-2xl">
                                    <Star color="#F59E0B" size={24} fill="#F59E0B" />
                                </View>
                                <View className="flex-1">
                                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-lg">Next: Morning Adhkar</Text>
                                    <View className="h-1.5 w-full bg-white/5 rounded-full mt-3 overflow-hidden">
                                        <View className="h-full bg-primary w-1/3" />
                                    </View>
                                </View>
                                <View className="items-end">
                                    <Text className="text-primary text-xs font-bold">+50 XP</Text>
                                </View>
                            </View>
                        </GlassCard>
                    </TouchableOpacity>

                    <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={onOpenDhikr}
                        className="mt-4"
                    >
                        <GlassCard className="p-6 border-white/5 bg-white/5">
                            <View className="flex-row items-center justify-between">
                                <View className="flex-row items-center space-x-4">
                                    <View className="bg-white/10 p-3 rounded-2xl">
                                        <RotateCcw color="#94A3B8" size={20} />
                                    </View>
                                    <View>
                                        <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-lg">Digital Tasbih</Text>
                                        <Text className="text-white/40 text-[10px] uppercase font-bold tracking-widest mt-0.5">Start Session</Text>
                                    </View>
                                </View>
                                <ChevronRight color="rgba(255,255,255,0.2)" size={20} />
                            </View>
                        </GlassCard>
                    </TouchableOpacity>
                </View>

                {/* Timetable Section Refinement */}
                <View className="px-8 mt-12">
                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-xl mb-4">
                        Flow of the Day
                    </Text>
                    <GlassCard className="p-2 border-white/10">
                        {timings && PRAYER_NAMES.map((name, index) => {
                            const pTime = timings[name as keyof typeof timings];
                            const isNext = name === nextPrayerInfo?.name;
                            const isPassed = !isNext && getMinutesBetween(currentTime, pTime) <= 0;

                            return (
                                <View
                                    key={name}
                                    className={`flex-row items-center justify-between p-5 px-6 ${index !== PRAYER_NAMES.length - 1 ? 'border-b border-white/5' : ''
                                        }`}
                                >
                                    <View className="flex-row items-center space-x-4">
                                        <View className={`w-3 h-3 rounded-full ${isNext ? 'bg-primary shadow-[0_0_10px_#F59E0B]' : isPassed ? 'bg-white/10' : 'bg-white/30'
                                            }`} />
                                        <Text
                                            style={{ fontFamily: isNext ? 'Outfit-Bold' : 'Inter-Regular' }}
                                            className={isPassed ? 'text-white/20 text-xl' : 'text-white text-xl'}
                                        >
                                            {name}
                                        </Text>
                                    </View>
                                    <TouchableOpacity
                                        onPress={() => handleSetAlert(name, pTime)}
                                        className="flex-row items-center space-x-2"
                                    >
                                        {isNext && <Text className="text-primary text-[10px] font-bold uppercase mr-2">Now active</Text>}
                                        <Text
                                            style={{ fontFamily: 'Inter-Regular', color: scheduledAlerts.includes(name) ? '#F59E0B' : 'rgba(255,255,255,0.6)' }}
                                            className={isPassed ? 'text-white/20 text-base' : 'text-base'}
                                        >
                                            {pTime}
                                        </Text>
                                        {scheduledAlerts.includes(name) && <Clock color="#F59E0B" size={12} />}
                                    </TouchableOpacity>
                                </View>
                            );
                        })}
                    </GlassCard>
                </View>
            </ScrollView>

            {/* Footer Navigation Bar */}
            <View className="absolute bottom-8 left-8 right-8">
                <GlassCard className="h-20 p-0 rounded-full flex-row items-center justify-around px-2 border-white/20 bg-[#0F172AD0]">
                    <TouchableOpacity className="items-center bg-white/10 p-3 rounded-full">
                        <Sun color="#F59E0B" size={24} />
                    </TouchableOpacity>
                    <TouchableOpacity className="items-center p-3" onPress={onOpenSunnah}>
                        <Target color="#94A3B8" size={24} />
                    </TouchableOpacity>
                    <TouchableOpacity className="items-center p-3" onPress={onOpenDhikr}>
                        <RotateCcw color="#94A3B8" size={24} />
                    </TouchableOpacity>
                    <TouchableOpacity className="items-center p-3" onPress={onOpenBarakah}>
                        <Zap color="#94A3B8" size={24} />
                    </TouchableOpacity>
                    <TouchableOpacity className="items-center p-3" onPress={onOpenQibla}>
                        <Compass color="#94A3B8" size={24} />
                    </TouchableOpacity>
                </GlassCard>
            </View>
        </View>
    );
};
