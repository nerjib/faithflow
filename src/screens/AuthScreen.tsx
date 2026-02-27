import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Dimensions, ActivityIndicator } from 'react-native';
import { MotiView, AnimatePresence } from 'moti';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { User, Mail, Lock, Sparkles, ArrowLeft, Users, ShieldCheck } from 'lucide-react-native';
import { UserService } from '../services/userService';

const { width } = Dimensions.get('window');

interface AuthScreenProps {
    onBack: () => void;
    onAuthSuccess: (user: any) => void;
}

export const AuthScreen = ({ onBack, onAuthSuccess }: AuthScreenProps) => {
    const [mode, setMode] = useState<'login' | 'register'>('register');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async () => {
        if (!email || !password || (mode === 'register' && !username)) {
            setError('Please fill in all spiritual fields.');
            return;
        }

        setError(null);
        setLoading(true);
        try {
            let user;
            if (mode === 'register') {
                user = await UserService.register(username, email, password);
            } else {
                user = await UserService.login(email, password);
            }
            onAuthSuccess(user);
        } catch (e: any) {
            setError(e.message || 'The connection to our records was interrupted.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView className="flex-1 bg-secondary-dark">
            <View className="pt-16 px-8 pb-32">
                <TouchableOpacity
                    onPress={onBack}
                    className="bg-white/10 p-3 rounded-full border border-white/10 self-start mb-10"
                >
                    <ArrowLeft color="white" size={20} />
                </TouchableOpacity>

                <MotiView
                    from={{ opacity: 0, translateY: -20 }}
                    animate={{ opacity: 1, translateY: 0 }}
                >
                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-3xl">
                        {mode === 'register' ? 'Join the' : 'Welcome to the'}
                    </Text>
                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-primary text-4xl mt-1">
                        FaithFlow Community
                    </Text>
                    <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/40 text-sm mt-3 leading-6">
                        {mode === 'register'
                            ? 'Sync your spiritual journey across devices and join the global Hall of Faith.'
                            : 'Continue your journey where you left off.'}
                    </Text>
                </MotiView>

                <View className="mt-12 space-y-6">
                    <AnimatePresence>
                        {error && (
                            <MotiView
                                from={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-red-500/20 border border-red-500/30 p-4 rounded-2xl mb-4"
                            >
                                <Text className="text-red-400 text-xs text-center font-bold uppercase tracking-widest">{error}</Text>
                            </MotiView>
                        )}
                    </AnimatePresence>

                    <GlassCard className="p-8 space-y-6">
                        {mode === 'register' && (
                            <View className="space-y-2">
                                <Text className="text-white/40 text-[10px] font-bold uppercase tracking-widest ml-1">Prophetic Name (Username)</Text>
                                <View className="flex-row items-center bg-white/5 border border-white/10 rounded-2xl px-4 py-3">
                                    <User color="rgba(255,255,255,0.3)" size={18} />
                                    <TextInput
                                        className="flex-1 ml-3 text-white"
                                        placeholder="Zaid A."
                                        placeholderTextColor="rgba(255,255,255,0.1)"
                                        value={username}
                                        onChangeText={setUsername}
                                    />
                                </View>
                            </View>
                        )}

                        <View className="space-y-2">
                            <Text className="text-white/40 text-[10px] font-bold uppercase tracking-widest ml-1">Scroll of Light (Email)</Text>
                            <View className="flex-row items-center bg-white/5 border border-white/10 rounded-2xl px-4 py-3">
                                <Mail color="rgba(255,255,255,0.3)" size={18} />
                                <TextInput
                                    className="flex-1 ml-3 text-white"
                                    placeholder="soul@sync.com"
                                    placeholderTextColor="rgba(255,255,255,0.1)"
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>

                        <View className="space-y-2">
                            <Text className="text-white/40 text-[10px] font-bold uppercase tracking-widest ml-1">Seal of Protection (Password)</Text>
                            <View className="flex-row items-center bg-white/5 border border-white/10 rounded-2xl px-4 py-3">
                                <Lock color="rgba(255,255,255,0.3)" size={18} />
                                <TextInput
                                    className="flex-1 ml-3 text-white"
                                    placeholder="••••••••"
                                    placeholderTextColor="rgba(255,255,255,0.1)"
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry
                                />
                            </View>
                        </View>

                        <View className="pt-4">
                            <PrimaryButton
                                label={loading ? '' : mode === 'register' ? 'Illuminate My Path' : 'Step Inside'}
                                icon={loading ? <ActivityIndicator color="white" /> : <Sparkles color="white" size={18} />}
                                onPress={handleSubmit}
                                disabled={loading}
                            />
                        </View>
                    </GlassCard>

                    <TouchableOpacity
                        onPress={() => setMode(mode === 'register' ? 'login' : 'register')}
                        className="mt-6 items-center"
                    >
                        <Text className="text-white/40 text-sm">
                            {mode === 'register' ? 'Already have a profile?' : 'New to FaithFlow?'}
                            <Text className="text-primary font-bold"> {mode === 'register' ? 'Sign In' : 'Join Now'}</Text>
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Benefits */}
                <View className="mt-20 flex-row justify-between">
                    <View className="items-center flex-1">
                        <View className="bg-primary/10 p-4 rounded-2xl mb-3">
                            <ShieldCheck color="#F59E0B" size={24} />
                        </View>
                        <Text className="text-white/60 text-[10px] uppercase font-bold text-center">Cloud Guarded</Text>
                    </View>
                    <View className="items-center flex-1">
                        <View className="bg-primary/10 p-4 rounded-2xl mb-3">
                            <Users color="#F59E0B" size={24} />
                        </View>
                        <Text className="text-white/60 text-[10px] uppercase font-bold text-center">Hall of Faith</Text>
                    </View>
                    <View className="items-center flex-1">
                        <View className="bg-primary/10 p-4 rounded-2xl mb-3">
                            <Sparkles color="#F59E0B" size={24} />
                        </View>
                        <Text className="text-white/60 text-[10px] uppercase font-bold text-center">Multi-Sync</Text>
                    </View>
                </View>
            </View>
        </ScrollView>
    );
};
