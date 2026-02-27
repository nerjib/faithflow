import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Dimensions, ImageBackground } from 'react-native';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard } from '../components/GlassCard';
import { Lock, Play, BookOpen, Clock, Star, ArrowLeft, Search, Filter } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const VAULT_CATEGORIES = ['All', 'Spiritual', 'Mental', 'Productivity', 'Sunnah'];

const VAULT_ITEMS = [
    {
        id: '1',
        title: 'Morning Adhkar Masterclass',
        instructor: 'Shaykh Al-Hakim',
        duration: '12 mins',
        category: 'Spiritual',
        isPremium: true,
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e',
    },
    {
        id: '2',
        title: 'The Prophetic Morning Routine',
        instructor: 'AI Architect',
        duration: '8 mins',
        category: 'Sunnah',
        isPremium: false,
        image: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843',
    },
    {
        id: '3',
        title: 'Deep Focus & Barakah',
        instructor: 'Prof. Karim',
        duration: '15 mins',
        category: 'Productivity',
        isPremium: true,
        image: 'https://images.unsplash.com/photo-1493612276216-ee3925520721',
    },
];

interface GrowthVaultProps {
    onBack: () => void;
    onOpenPaywall: () => void;
    isPremium: boolean;
}

export const GrowthVault = ({ onBack, onOpenPaywall, isPremium }: GrowthVaultProps) => {
    const [selectedCategory, setSelectedCategory] = useState('All');

    return (
        <View className="flex-1 bg-secondary-dark">
            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
                {/* Header Section */}
                <View className="pt-16 px-8 pb-6">
                    <View className="flex-row items-center justify-between mb-8">
                        <TouchableOpacity
                            onPress={onBack}
                            className="bg-white/10 p-3 rounded-full border border-white/10"
                        >
                            <ArrowLeft color="white" size={20} />
                        </TouchableOpacity>
                        {isPremium && (
                            <View className="bg-primary/20 flex-row items-center px-4 py-2 rounded-full border border-primary/20">
                                <Star color="#F59E0B" size={14} fill="#F59E0B" />
                                <Text className="text-primary text-[10px] font-bold ml-2 uppercase tracking-widest">Premium Member</Text>
                            </View>
                        )}
                    </View>

                    <MotiView
                        from={{ opacity: 0, translateY: -10 }}
                        animate={{ opacity: 1, translateY: 0 }}
                    >
                        <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-3xl">
                            Growth <Text className="text-primary italic">Vault</Text>
                        </Text>
                        <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/40 text-sm mt-1">
                            Unlock exclusive wisdom for your soul journey.
                        </Text>
                    </MotiView>

                    {/* Search Bar Placeholder */}
                    <MotiView
                        from={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 200 }}
                        className="mt-8 flex-row items-center bg-white/5 border border-white/10 rounded-2xl px-4 py-3"
                    >
                        <Search color="rgba(255,255,255,0.3)" size={18} />
                        <Text className="text-white/20 ml-3 text-sm">Search the vault...</Text>
                    </MotiView>
                </View>

                {/* Categories Horizontal */}
                <View className="mt-2">
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingHorizontal: 32 }}
                    >
                        {VAULT_CATEGORIES.map((cat) => (
                            <TouchableOpacity
                                key={cat}
                                onPress={() => setSelectedCategory(cat)}
                                className={`mr-3 px-6 py-2 rounded-full border ${selectedCategory === cat ? 'bg-primary border-primary' : 'bg-white/5 border-white/10'
                                    }`}
                            >
                                <Text className={`text-xs font-bold ${selectedCategory === cat ? 'text-white' : 'text-white/40'}`}>
                                    {cat}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Featured Card */}
                <View className="px-8 mt-10">
                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-lg mb-4">Featured Wisdom</Text>
                    <TouchableOpacity activeOpacity={0.9}>
                        <MotiView
                            from={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="h-64 rounded-[40px] overflow-hidden relative"
                        >
                            <LinearGradient
                                colors={['transparent', 'rgba(2, 6, 23, 0.9)']}
                                className="absolute inset-0 z-10"
                            />
                            <View className="absolute inset-0 bg-slate-800" />
                            <View className="absolute z-20 bottom-8 left-8 right-8">
                                <View className="flex-row items-center space-x-2 mb-2">
                                    <Clock color="rgba(255,255,255,0.6)" size={14} />
                                    <Text className="text-white/60 text-[10px] font-bold tracking-widest uppercase">20 min course</Text>
                                </View>
                                <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-2xl">The Science of Barakah</Text>
                                <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/50 text-xs mt-1">Unlock productivity through spiritual alignment.</Text>

                                <View className="flex-row items-center justify-between mt-6">
                                    <View className="bg-primary px-6 py-2 rounded-xl flex-row items-center">
                                        <Play color="white" size={14} fill="white" />
                                        <Text className="text-white text-xs font-bold ml-2">Resume</Text>
                                    </View>
                                    <View className="w-10 h-10 rounded-full border border-white/20 items-center justify-center">
                                        <Star color="white" size={16} />
                                    </View>
                                </View>
                            </View>
                        </MotiView>
                    </TouchableOpacity>
                </View>

                {/* Content Grid */}
                <View className="px-8 mt-10 pb-20">
                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-lg mb-4">Continue Learning</Text>
                    <View className="space-y-4">
                        {VAULT_ITEMS.map((item, index) => (
                            <MotiView
                                key={item.id}
                                from={{ opacity: 0, translateY: 20 }}
                                animate={{ opacity: 1, translateY: 0 }}
                                transition={{ delay: 300 + (index * 100) }}
                            >
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    onPress={() => item.isPremium && !isPremium ? onOpenPaywall() : console.log('Playing content')}
                                >
                                    <GlassCard className="p-4 border-white/10 flex-row items-center space-x-4">
                                        <View className="w-20 h-20 bg-slate-700 rounded-2xl items-center justify-center">
                                            <BookOpen color="rgba(255,255,255,0.2)" size={32} />
                                        </View>
                                        <View className="flex-1">
                                            <View className="flex-row items-center justify-between">
                                                <Text className="text-primary text-[10px] uppercase font-bold tracking-tighter">{item.category}</Text>
                                                {item.isPremium && !isPremium && <Lock color="rgba(255,255,255,0.2)" size={12} />}
                                            </View>
                                            <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-md mt-1">{item.title}</Text>
                                            <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/40 text-[10px] mt-0.5">{item.instructor}</Text>

                                            <View className="flex-row items-center mt-2 space-x-3">
                                                <View className="flex-row items-center space-x-1">
                                                    <Clock color="rgba(255,255,255,0.3)" size={10} />
                                                    <Text className="text-white/30 text-[9px]">{item.duration}</Text>
                                                </View>
                                            </View>
                                        </View>
                                    </GlassCard>
                                </TouchableOpacity>
                            </MotiView>
                        ))}
                    </View>
                </View>
            </ScrollView>
        </View>
    );
};
