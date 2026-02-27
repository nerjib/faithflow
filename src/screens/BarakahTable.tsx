import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Dimensions, Image, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard } from '../components/GlassCard';
import { Trophy, TrendingUp, Users, ArrowLeft, Heart, Zap, Medal, RefreshCw, Trash2 } from 'lucide-react-native';
import { UserService, UserProfile } from '../services/userService';

const { width } = Dimensions.get('window');

const LEADERBOARD_DATA = [
    { id: '1', name: 'Zaid A.', points: '12,450', level: 'Level 24', avatar: 'https://i.pravatar.cc/150?u=zaid' },
    { id: '2', name: 'Leila M.', points: '10,200', level: 'Level 21', avatar: 'https://i.pravatar.cc/150?u=leila' },
    { id: '3', name: 'Omar K.', points: '9,850', level: 'Level 19', avatar: 'https://i.pravatar.cc/150?u=omar' },
    { id: '4', name: 'Fatima S.', points: '8,400', level: 'Level 17', avatar: 'https://i.pravatar.cc/150?u=fatima', isUser: true },
    { id: '5', name: 'Yusuf R.', points: '7,900', level: 'Level 16', avatar: 'https://i.pravatar.cc/150?u=yusuf' },
    { id: '6', name: 'Amira L.', points: '7,200', level: 'Level 15', avatar: 'https://i.pravatar.cc/150?u=amira' },
];

interface BarakahTableProps {
    onBack: () => void;
    onOpenPaywall: () => void;
    onLogout: () => void;
    userXP: number;
    userId: string | null;
}

export const BarakahTable = ({ onBack, onOpenPaywall, onLogout, userXP, userId }: BarakahTableProps) => {
    const [leaderboard, setLeaderboard] = useState<UserProfile[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [activeTimeframe, setActiveTimeframe] = useState('all_time');

    const fetchLeaderboard = async (showLoading = true) => {
        if (showLoading) setIsLoading(true);
        try {
            const data = await UserService.getLeaderboard(activeTimeframe);
            setLeaderboard(data);
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    };

    useEffect(() => {
        fetchLeaderboard();
    }, [activeTimeframe]);

    const onRefresh = () => {
        setIsRefreshing(true);
        fetchLeaderboard(false);
    };

    // Integrate the user into the fetched leaderboard if they aren't in the top list
    const displayedLeaderboard = useMemo(() => {
        const sorted = [...leaderboard].sort((a, b) => b.xp - a.xp);
        // If user is not in top 20, we could potentially append them or handle specially
        // For now, let's just use the sorted list
        return sorted;
    }, [leaderboard, userXP]);

    const handleDeleteAccount = () => {
        if (!userId) return;

        Alert.alert(
            "Expunge Spiritual Records?",
            "This action is permanent. All your Barakah, progress, and reflections will be deleted from the FaithFlow library.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete Forever",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            setIsLoading(true);
                            await UserService.deleteAccount(userId);
                            Alert.alert("Records Expunged", "Your journey has been respectfully removed.");
                            onLogout(); // Properly reset the app state
                        } catch (e) {
                            Alert.alert("Error", "Migration interrupted. Please try again.");
                        } finally {
                            setIsLoading(false);
                        }
                    }
                }
            ]
        );
    };
    return (
        <View className="flex-1 bg-secondary-dark">
            <ScrollView
                showsVerticalScrollIndicator={false}
                className="flex-1"
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={onRefresh}
                        tintColor="#F59E0B"
                    />
                }
            >
                {/* Header Section */}
                <View className="pt-16 px-8 pb-10">
                    <View className="flex-row items-center justify-between mb-8">
                        <TouchableOpacity
                            onPress={onBack}
                            className="bg-white/10 p-3 rounded-full border border-white/10"
                        >
                            <ArrowLeft color="white" size={20} />
                        </TouchableOpacity>
                        <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-xl">
                            Global Barakah
                        </Text>
                        <TouchableOpacity className="bg-white/10 p-3 rounded-full border border-white/10">
                            <Users color="white" size={20} />
                        </TouchableOpacity>
                    </View>

                    <MotiView
                        from={{ opacity: 0, translateY: -10 }}
                        animate={{ opacity: 1, translateY: 0 }}
                        className="items-center"
                    >
                        <View className="bg-primary/20 p-6 rounded-full border border-primary/20 mb-4 shadow-[0_0_30px_#F59E0B33]">
                            <Trophy color="#F59E0B" size={48} strokeWidth={1.5} />
                        </View>
                        <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-3xl text-center">
                            SoulSync <Text className="text-primary">Hall of Faith</Text>
                        </Text>
                        <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/40 text-sm mt-2 text-center px-4">
                            Growing together with over 45,000 souls worldwide.
                        </Text>
                    </MotiView>
                </View>

                {/* Global Stats Horizontal */}
                <View className="px-8 flex-row justify-between space-x-4 mb-10">
                    <GlassCard className="flex-1 p-4 items-center bg-white/5 border-white/5">
                        <Heart color="#F43F5E" size={18} />
                        <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-md mt-1">2.4M</Text>
                        <Text className="text-white/20 text-[8px] uppercase font-bold tracking-widest mt-0.5">Dhikr Shared</Text>
                    </GlassCard>
                    <GlassCard className="flex-1 p-4 items-center bg-white/5 border-white/5">
                        <TrendingUp color="#10B981" size={18} />
                        <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-md mt-1">98%</Text>
                        <Text className="text-white/20 text-[8px] uppercase font-bold tracking-widest mt-0.5">Global Mood</Text>
                    </GlassCard>
                </View>

                {/* Leaderboard List */}
                <View className="px-8 pb-20">
                    <View className="flex-row items-center justify-between mb-6">
                        <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-lg">Top Soul Architects</Text>
                        <View className="flex-row space-x-2">
                            {['daily', 'weekly', 'all_time'].map((t) => (
                                <TouchableOpacity
                                    key={t}
                                    onPress={() => setActiveTimeframe(t)}
                                    className={`px-2 py-1 rounded-md border ${activeTimeframe === t ? 'bg-primary/20 border-primary' : 'bg-white/5 border-white/5'}`}
                                >
                                    <Text className={`text-[8px] uppercase font-bold tracking-widest ${activeTimeframe === t ? 'text-primary' : 'text-white/40'}`}>
                                        {t.replace('_', ' ')}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View className="space-y-3">
                        {!userId ? (
                            <MotiView
                                from={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="mt-8 items-center pb-20"
                            >
                                <View className="bg-primary/20 p-6 rounded-[40px] mb-6">
                                    <Users color="#F59E0B" size={48} />
                                </View>
                                <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-xl text-center">Join the Hall of Faith</Text>
                                <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/40 text-sm text-center mt-3 px-6 leading-6">
                                    Connect your soul to see the global leaderboard and share your progress with the community.
                                </Text>
                            </MotiView>
                        ) : isLoading ? (
                            <View className="py-20 items-center">
                                <ActivityIndicator color="#F59E0B" />
                            </View>
                        ) :
                            displayedLeaderboard.map((user: UserProfile, index: number) => (
                                <MotiView
                                    key={user.id}
                                    from={{ opacity: 0, translateX: -20 }}
                                    animate={{ opacity: 1, translateX: 0 }}
                                    transition={{ delay: 200 + (index * 100) }}
                                >
                                    <TouchableOpacity activeOpacity={0.8}>
                                        <GlassCard
                                            className={`p-4 flex-row items-center space-x-4 border-white/5 ${user.id === userId ? 'border-primary/40 bg-primary/10' : 'bg-white/5'
                                                }`}
                                        >
                                            <View className="w-8 items-center justify-center">
                                                {index < 3 ? (
                                                    <Medal
                                                        color={index === 0 ? '#F59E0B' : index === 1 ? '#94A3B8' : '#B45309'}
                                                        size={20}
                                                        strokeWidth={2.5}
                                                    />
                                                ) : (
                                                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white/20 text-lg">{index + 1}</Text>
                                                )}
                                            </View>

                                            {/* Avatar Mock */}
                                            <View className="w-12 h-12 rounded-full bg-slate-700 border border-white/10 items-center justify-center overflow-hidden">
                                                <Image source={{ uri: user.avatar_url }} style={{ width: 48, height: 48 }} />
                                            </View>

                                            <View className="flex-1">
                                                <View className="flex-row items-center space-x-2">
                                                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-base">{user.username}</Text>
                                                    {user.id === userId && <View className="bg-primary/20 px-1.5 py-0.5 rounded-md"><Text className="text-primary text-[8px] font-bold">YOU</Text></View>}
                                                </View>
                                                <Text className="text-white/30 text-[10px] font-bold uppercase tracking-tighter">{user.level}</Text>
                                            </View>

                                            <View className="items-end">
                                                <View className="flex-row items-center space-x-1">
                                                    <Zap color="#F59E0B" size={12} fill="#F59E0B" />
                                                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-md">{user.xp.toLocaleString()}</Text>
                                                </View>
                                                <Text className="text-white/20 text-[8px] uppercase font-bold tracking-widest">Soul XP</Text>
                                            </View>
                                        </GlassCard>
                                    </TouchableOpacity>
                                </MotiView>
                            ))}
                    </View>
                </View>
            </ScrollView>

            {/* Bottom User Rank Sticky */}
            <View className="absolute bottom-8 left-8 right-8">
                <GlassCard className="p-5 border-primary/50 bg-[#0F172AD0] flex-row items-center justify-between">
                    <View className="flex-row items-center space-x-4">
                        <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center border border-primary/30">
                            <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-primary">#4</Text>
                        </View>
                        <View className="flex-1">
                            <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white">Your Global Rank</Text>
                            <Text className="text-white/40 text-[10px]">Just 1,450 XP to surpass Omar K.</Text>
                        </View>
                    </View>

                    <View className="flex-row items-center space-x-2">
                        {userId && (
                            <TouchableOpacity
                                className="bg-red-500/20 p-2.5 rounded-xl border border-red-500/30"
                                onPress={handleDeleteAccount}
                            >
                                <Trash2 color="#F87171" size={18} />
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity className="bg-primary px-4 py-2.5 rounded-xl" onPress={onOpenPaywall}>
                            <Text className="text-white text-xs font-bold">Boost XP</Text>
                        </TouchableOpacity>
                    </View>
                </GlassCard>
            </View>
        </View>
    );
};
