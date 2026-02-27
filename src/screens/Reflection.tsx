import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Dimensions, KeyboardAvoidingView, Platform } from 'react-native';
import { MotiView, AnimatePresence, MotiText } from 'moti';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { Sparkles, MessageCircle, Send, ArrowLeft, Brain, Heart, Star, Wind, RefreshCw, Volume2, Mic, MicOff, Loader2 } from 'lucide-react-native';
import { generateSpiritualGuidance, transcribeAudio } from '../services/aiService';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

interface ReflectionProps {
    onBack: () => void;
    onUpdateXP?: (xp: number) => void;
    coachName?: string;
}

export const Reflection = ({ onBack, onUpdateXP, coachName = 'Al-Hakim' }: ReflectionProps) => {
    const [thought, setThought] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [aiResponse, setAiResponse] = useState<string | null>(null);
    const [showBreathing, setShowBreathing] = useState(true);
    const [promptIndex, setPromptIndex] = useState(0);
    const [isSaved, setIsSaved] = useState(false);
    const [stats, setStats] = useState({ spirituality: 0, mindfulness: 0, level: '1' });

    // Voice Section State
    const [recording, setRecording] = useState<Audio.Recording | null>(null);
    const [isTranscribing, setIsTranscribing] = useState(false);

    const prompts = [
        "What was a hidden blessing you noticed today?",
        "How did you see Divine Mercy in a challenge today?",
        "Who is one person you are grateful to have in your life?",
        "What is a small detail of nature that wowed you today?",
        "Which of your goals felt most aligned with your values today?"
    ];

    const handleSaveWitness = () => {
        setIsSaved(true);
        if (onUpdateXP) onUpdateXP(15);
    };

    const handleSealCycle = () => {
        if (onUpdateXP) onUpdateXP(25);
        onBack();
    };

    const startRecording = async () => {
        try {
            const permission = await Audio.requestPermissionsAsync();
            if (permission.status === 'granted') {
                await Audio.setAudioModeAsync({
                    allowsRecordingIOS: true,
                    playsInSilentModeIOS: true,
                });

                const { recording } = await Audio.Recording.createAsync(
                    Audio.RecordingOptionsPresets.HIGH_QUALITY
                );
                setRecording(recording);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }
        } catch (err) {
            console.error('Failed to start recording', err);
        }
    };

    const stopRecording = async () => {
        if (!recording) return;
        setRecording(null);
        await recording.stopAndUnloadAsync();
        const uri = recording.getURI();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        if (uri) {
            handleTranscription(uri);
        }
    };

    const handleTranscription = async (uri: string) => {
        setIsTranscribing(true);
        try {
            const text = await transcribeAudio(uri);
            if (text) {
                setThought(prev => prev ? `${prev} ${text}` : text);
            }
        } catch (error) {
            console.error('Transcription failed:', error);
        } finally {
            setIsTranscribing(false);
        }
    };

    const handleReflect = async () => {
        if (!thought.trim()) return;

        setIsAnalyzing(true);
        try {
            const response = await generateSpiritualGuidance(thought, coachName);
            setAiResponse(response);

            // Calculate dynamic rewards based on depth
            const wordCount = thought.trim().split(/\s+/).length;
            setStats({
                spirituality: Math.floor(wordCount / 5) + 5,
                mindfulness: Math.floor(wordCount / 10) + 3,
                level: wordCount > 50 ? '3' : '2'
            });
        } catch (error) {
            console.error(error);
            setAiResponse("I am listening, but the connection to my library of wisdom is currently weak. Know that your reflection is seen and valued.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            className="flex-1 bg-secondary-dark"
        >
            {/* Dynamic Background Glow */}
            <MotiView
                animate={{
                    opacity: thought.length > 50 ? 0.3 : 0.1,
                    scale: thought.length > 50 ? 1.2 : 1,
                }}
                className="absolute top-1/4 left-1/4 w-60 h-60 bg-primary/40 rounded-full blur-3xl"
            />
            <ScrollView className="flex-1 px-8 pt-16">
                <View className="flex-row items-center justify-between mb-8">
                    <TouchableOpacity
                        onPress={onBack}
                        className="bg-white/10 p-3 rounded-full border border-white/10"
                    >
                        <ArrowLeft color="white" size={20} />
                    </TouchableOpacity>
                    <View className="flex-row items-center space-x-3">
                        <TouchableOpacity className="bg-white/5 p-2 rounded-lg border border-white/10">
                            <Volume2 color="rgba(255,255,255,0.4)" size={16} />
                        </TouchableOpacity>
                        <View className="items-end">
                            <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-xl">
                                Gratitude Cycle
                            </Text>
                            <Text style={{ fontFamily: 'Inter-Regular' }} className="text-primary text-[10px] font-bold uppercase tracking-widest">
                                Deep Reflection
                            </Text>
                        </View>
                    </View>
                </View>

                <AnimatePresence>
                    {showBreathing ? (
                        <MotiView
                            from={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.1 }}
                            className="flex-1 items-center justify-center py-20"
                        >
                            <MotiView
                                from={{ scale: 1 }}
                                animate={{ scale: [1, 1.4, 1] }}
                                transition={{
                                    duration: 4000,
                                    loop: true,
                                    type: 'timing',
                                }}
                                className="w-32 h-32 rounded-full border-2 border-primary/30 items-center justify-center"
                            >
                                <MotiView
                                    animate={{ scale: [0.8, 1.2, 0.8] }}
                                    transition={{ duration: 4000, loop: true }}
                                    className="w-20 h-20 rounded-full bg-primary/20 items-center justify-center"
                                >
                                    <Wind color="#F59E0B" size={32} />
                                </MotiView>
                            </MotiView>

                            <MotiText
                                animate={{ opacity: [0.4, 1, 0.4] }}
                                transition={{ duration: 4000, loop: true }}
                                style={{ fontFamily: 'Outfit-Bold' }}
                                className="text-white text-2xl mt-12 text-center"
                            >
                                Inhale Peace...{"\n"}
                                <Text className="text-primary text-lg">Exhale the World</Text>
                            </MotiText>

                            <TouchableOpacity
                                onPress={() => setShowBreathing(false)}
                                className="mt-20 bg-white/10 px-8 py-4 rounded-3xl border border-white/10"
                            >
                                <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white">Begin My Reflection</Text>
                            </TouchableOpacity>
                        </MotiView>
                    ) : (
                        <MotiView
                            from={{ opacity: 0, translateY: 30 }}
                            animate={{ opacity: 1, translateY: 0 }}
                            className="flex-1"
                        >
                            {/* Input Area */}
                            <View>
                                <View className="flex-row items-center justify-between mb-4">
                                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-lg">
                                        Your Guided Prompt
                                    </Text>
                                    <TouchableOpacity
                                        onPress={() => setPromptIndex((prev) => (prev + 1) % prompts.length)}
                                        className="flex-row items-center space-x-1"
                                    >
                                        <RefreshCw color="#F59E0B" size={12} />
                                        <Text className="text-primary text-[10px] font-bold uppercase">New Prompt</Text>
                                    </TouchableOpacity>
                                </View>

                                <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/60 italic mb-6 leading-6">
                                    "{prompts[promptIndex]}"
                                </Text>

                                <View className="bg-white/5 border border-white/10 rounded-[40px] p-8 min-h-[300px] shadow-2xl">
                                    <TextInput
                                        multiline
                                        placeholder="Speak from your heart..."
                                        placeholderTextColor="rgba(255,255,255,0.1)"
                                        value={thought}
                                        onChangeText={setThought}
                                        style={{
                                            fontFamily: 'Inter-Regular',
                                            color: 'white',
                                            fontSize: 18,
                                            lineHeight: 28,
                                            textAlignVertical: 'top'
                                        }}
                                        className="flex-1"
                                    />

                                    <View className="flex-row justify-between items-center mt-4">
                                        <Text className="text-white/20 text-[10px] font-bold uppercase tracking-widest">
                                            {thought.trim().split(/\s+/).filter(x => x).length} words spoken
                                        </Text>

                                        <View className="flex-row items-center space-x-4">
                                            {isTranscribing && (
                                                <MotiView
                                                    from={{ opacity: 0, rotate: '0deg' }}
                                                    animate={{ opacity: 1, rotate: '360deg' }}
                                                    transition={{ loop: true, duration: 1000, type: 'timing' }}
                                                >
                                                    <Loader2 color="#F59E0B" size={20} />
                                                </MotiView>
                                            )}

                                            <TouchableOpacity
                                                onPress={recording ? stopRecording : startRecording}
                                                className={`p-4 rounded-full ${recording ? 'bg-red-500' : 'bg-primary'}`}
                                            >
                                                {recording ? (
                                                    <MotiView
                                                        animate={{ scale: [1, 1.2, 1] }}
                                                        transition={{ loop: true, duration: 1000 }}
                                                    >
                                                        <MicOff color="white" size={24} />
                                                    </MotiView>
                                                ) : (
                                                    <Mic color="white" size={24} />
                                                )}
                                            </TouchableOpacity>

                                            {thought.length > 0 && (
                                                <MotiView from={{ scale: 0 }} animate={{ scale: 1 }}>
                                                    <Heart color={thought.length > 50 ? "#F43F5E" : "rgba(255,255,255,0.1)"} size={16} fill={thought.length > 50 ? "#F43F5E" : "transparent"} />
                                                </MotiView>
                                            )}
                                        </View>
                                    </View>
                                </View>
                            </View>

                            {/* AI Interaction Section */}
                            <View className="mt-8 space-y-6 pb-20">
                                {!aiResponse && !isAnalyzing ? (
                                    <MotiView
                                        from={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                    >
                                        <PrimaryButton
                                            label="Share with Coach"
                                            icon={<Send color="white" size={18} />}
                                            onPress={handleReflect}
                                            disabled={!thought.trim()}
                                        />
                                    </MotiView>
                                ) : null}

                                {isAnalyzing && (
                                    <MotiView
                                        from={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="items-center py-10"
                                    >
                                        <MotiView
                                            from={{ rotate: '0deg' }}
                                            animate={{ rotate: '360deg' }}
                                            transition={{ loop: true, duration: 2000, type: 'timing' }}
                                        >
                                            <Sparkles color="#F59E0B" size={32} />
                                        </MotiView>
                                        <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/40 mt-4 animate-pulse">
                                            {coachName} is listening deeply...
                                        </Text>
                                    </MotiView>
                                )}

                                <AnimatePresence>
                                    {aiResponse && (
                                        <MotiView
                                            from={{ opacity: 0, scale: 0.9, translateY: 20 }}
                                            animate={{ opacity: 1, scale: 1, translateY: 0 }}
                                            transition={{ type: 'spring' }}
                                        >
                                            <GlassCard className="p-8 border-primary/30 bg-primary/5">
                                                <View className="flex-row items-center space-x-2 mb-4">
                                                    <View className="bg-primary p-2 rounded-xl">
                                                        <Brain color="white" size={18} />
                                                    </View>
                                                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-primary text-lg">
                                                        The Prophet's Wisdom
                                                    </Text>
                                                </View>
                                                <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/90 leading-7 text-base italic">
                                                    "{aiResponse}"
                                                </Text>

                                                <View className="flex-row items-center mt-10 space-x-4">
                                                    <TouchableOpacity
                                                        disabled={isSaved}
                                                        onPress={handleSaveWitness}
                                                        className={`px-6 py-3 rounded-2xl border ${isSaved ? 'bg-green-500/20 border-green-500/50' : 'bg-white/10 border-white/10'}`}
                                                    >
                                                        <Text className="text-white text-xs font-bold">
                                                            {isSaved ? 'Witness Saved' : 'Save Witness'}
                                                        </Text>
                                                    </TouchableOpacity>
                                                    <TouchableOpacity
                                                        onPress={handleSealCycle}
                                                        className="bg-primary px-6 py-3 rounded-2xl flex-1"
                                                    >
                                                        <Text className="text-white text-xs font-bold text-center">Seal Cycle</Text>
                                                    </TouchableOpacity>
                                                </View>
                                            </GlassCard>

                                            {/* Motivation Stats */}
                                            <View className="flex-row justify-between mt-8">
                                                <View className="bg-white/5 border border-white/10 rounded-3xl p-6 items-center flex-1 mr-4">
                                                    <Heart color="#F43F5E" size={24} />
                                                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-lg mt-1">+{stats.spirituality}</Text>
                                                    <Text className="text-white/30 text-[10px] uppercase font-bold tracking-tighter">Spirituality</Text>
                                                </View>
                                                <View className="bg-white/5 border border-white/10 rounded-3xl p-6 items-center flex-1 mr-4">
                                                    <Brain color="#6366F1" size={24} />
                                                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-lg mt-1">+{stats.mindfulness}</Text>
                                                    <Text className="text-white/30 text-[10px] uppercase font-bold tracking-tighter">Mindfulness</Text>
                                                </View>
                                                <View className="bg-white/5 border border-white/10 rounded-3xl p-6 items-center flex-1">
                                                    <Star color="#F59E0B" size={24} />
                                                    <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-lg mt-1">Lvl {stats.level}</Text>
                                                    <Text className="text-white/30 text-[10px] uppercase font-bold tracking-tighter">Reflection</Text>
                                                </View>
                                            </View>
                                        </MotiView>
                                    )}
                                </AnimatePresence>
                            </View>
                        </MotiView>
                    )}
                </AnimatePresence>
                {/* </View>*/}
            </ScrollView>
        </KeyboardAvoidingView >
    );
};
