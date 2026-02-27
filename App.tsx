import "./global.css";
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Dimensions, Image } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView, MotiText } from 'moti';
import { useFonts, Outfit_400Regular, Outfit_700Bold } from '@expo-google-fonts/outfit';
import { Inter_400Regular } from '@expo-google-fonts/inter';
import { Compass, ArrowRight } from 'lucide-react-native';
import * as SplashScreen from 'expo-splash-screen';
import { PrimaryButton } from './src/components/PrimaryButton';
import { GoalSelection } from './src/screens/GoalSelection';
import { AICoachSetup } from './src/screens/AICoachSetup';
import { Dashboard } from './src/screens/Dashboard';
import { Reflection } from './src/screens/Reflection';
import { GrowthVault } from './src/screens/GrowthVault';
import { QiblaFinder } from './src/screens/QiblaFinder';
import { BarakahTable } from './src/screens/BarakahTable';
import { PremiumPaywall } from './src/screens/PremiumPaywall';
import { SunnahChecklist } from './src/screens/SunnahChecklist';
import { DhikrCounter } from './src/screens/DhikrCounter';
import { AuthScreen } from './src/screens/AuthScreen';
import { CustomerCenterScreen } from './src/screens/CustomerCenterScreen';
import { UserService } from './src/services/userService';
import { SubscriptionService } from './src/services/subscriptionService';
import { RevenueCatService } from './src/services/revenueCatService';
import Purchases from 'react-native-purchases';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function App() {
  const [fontsLoaded] = useFonts({
    'Outfit-Regular': Outfit_400Regular,
    'Outfit-Bold': Outfit_700Bold,
    'Inter-Regular': Inter_400Regular,
  });

  const [step, setStep] = useState<'welcome' | 'goals' | 'aicsetup' | 'dashboard' | 'reflection' | 'vault' | 'qibla' | 'barakah' | 'paywall' | 'sunnah' | 'dhikr' | 'auth' | 'customer_center'>('welcome');
  const [selectedCoach, setSelectedCoach] = useState('Al-Hakim');
  const [isPremium, setIsPremium] = useState(false);
  const [trialUsed, setTrialUsed] = useState(false);
  const [userXP, setUserXP] = useState(8400);
  const [userId, setUserId] = useState<string | null>(null);

  const handleUpdateXP = async (amount: number) => {
    const finalAmount = isPremium ? amount * 3 : amount;
    setUserXP(prev => prev + finalAmount);
    if (!userId) return; // Guest mode skips backend sync

    // Sync to backend for persistence
    try {
      await UserService.syncXP(userId, finalAmount);
    } catch (e) {
      console.warn('Backend sync failed, will retry next session:', e);
    }
  };

  useEffect(() => {
    async function loadResourcesAndData() {
      try {
        // Load fonts
        if (fontsLoaded) {
          // Load persistent subscription status
          const savedPremiumStatus = await SubscriptionService.getPremiumStatus();
          setIsPremium(savedPremiumStatus);

          // Fetch latest XP from personal backend if logged in
          try {
            const savedUserId = await AsyncStorage.getItem('@FaithFlow:userId');

            // Initialize RevenueCat
            await RevenueCatService.initialize(savedUserId);

            // Add RevenueCat listener
            Purchases.addCustomerInfoUpdateListener((info) => {
              const hasPro = info.entitlements.active['FaithFlow Pro'] !== undefined;
              setIsPremium(hasPro);
              if (savedUserId) {
                UserService.syncSubscriptionStatus(savedUserId, hasPro).catch(console.error);
              }
            });

            if (savedUserId) {
              setUserId(savedUserId);
              const profile = await UserService.getProfile(savedUserId);
              if (profile) {
                setUserXP(profile.xp);
                setIsPremium(profile.is_premium);
                setTrialUsed(profile.trial_used);
                console.log('--- Reconencted to Soul Records ---');
              }
            } else {
              console.log('--- Navigating as Guest ---');
            }
          } catch (e) {
            console.log('Using local XP fallback');
          }

          SplashScreen.hideAsync();
        }
      } catch (e) {
        console.warn(e);
      }
    }
    loadResourcesAndData();
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  const handleGoalsSelected = (goals: string[]) => {
    setStep('aicsetup');
  };

  const handleNext = () => {
    setStep('goals');
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('@FaithFlow:userId');
    await RevenueCatService.logout();
    setUserId(null);
    setUserXP(8400); // Reset to base XP
    setStep('welcome');
  };

  const handleCoachSelected = (coach: string) => {
    setSelectedCoach(coach === 'wise' ? 'Al-Hakim' : coach === 'motivator' ? 'The Driver' : 'The Sage');
    setStep('dashboard');
  };

  const handleAuthSuccess = async (user: any) => {
    setUserId(user.id);
    await RevenueCatService.login(user.id);
    setUserXP(user.xp);
    await AsyncStorage.setItem('@FaithFlow:userId', user.id);
    setSelectedCoach(user.coach_name || 'Al-Hakim');
    setIsPremium(user.is_premium);
    setTrialUsed(user.trial_used);
    setStep('dashboard');
  };

  return (
    <View className="flex-1 bg-secondary-dark">
      <StatusBar style="light" />

      {/* Background Decorative Elements */}
      <MotiView
        from={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 0.3, scale: 1 }}
        transition={{ type: 'timing', duration: 2000, loop: true }}
        style={{
          position: 'absolute',
          top: -100,
          right: -100,
          width: 300,
          height: 300,
          borderRadius: 150,
        }}
      >
        <LinearGradient
          colors={['#F59E0B', 'transparent'] as const}
          style={{ flex: 1, borderRadius: 150 }}
        />
      </MotiView>

      <MotiView
        from={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 0.2, scale: 1 }}
        transition={{ type: 'timing', duration: 3000, delay: 500, loop: true }}
        style={{
          position: 'absolute',
          bottom: -50,
          left: -50,
          width: 250,
          height: 250,
          borderRadius: 125,
        }}
      >
        <LinearGradient
          colors={['#10B981', 'transparent'] as const}
          style={{ flex: 1, borderRadius: 125 }}
        />
      </MotiView>

      {step === 'welcome' && (
        <View className="flex-1 px-8 pt-20 pb-12 justify-between">
          <MotiView
            from={{ opacity: 0, translateY: -20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'spring', delay: 300 }}
            className="flex-row items-center space-x-2"
          >
            <View className="bg-primary/20 p-1 rounded-xl border border-primary/30 overflow-hidden">
              <Image
                source={require('./assets/logo.png')}
                style={{ width: 44, height: 44 }}
                resizeMode="contain"
              />
            </View>
            <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-2xl tracking-tight">
              FaithFlow
            </Text>
          </MotiView>

          <View>
            <MotiText
              from={{ opacity: 0, translateY: 20 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: 'spring', delay: 500 }}
              style={{ fontFamily: 'Outfit-Bold' }}
              className="text-white text-5xl leading-[60px]"
            >
              Align Your{"\n"}
              <Text className="text-primary italic">Daily Rhythm</Text>{"\n"}
              With Faith.
            </MotiText>

            <MotiText
              from={{ opacity: 0, translateY: 20 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: 'spring', delay: 700 }}
              style={{ fontFamily: 'Inter-Regular' }}
              className="text-white/60 text-lg mt-6 leading-7"
            >
              The world's first AI habit architect designed to seamlessly integrate
              spiritual growth into your modern lifestyle.
            </MotiText>
          </View>

          <View>
            <PrimaryButton
              label="Begin Your Journey"
              icon={<ArrowRight color="white" size={22} />}
              onPress={handleNext}
            />
            <MotiView
              from={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1100 }}
              className="items-center mt-6 space-y-4"
            >
              <Text style={{ fontFamily: 'Inter-Regular' }} className="text-white/40 text-sm">
                Start for free • No credit card required
              </Text>
              <TouchableOpacity onPress={() => setStep('auth')}>
                <Text style={{ fontFamily: 'Inter-Regular' }} className="text-primary text-sm font-bold">
                  Already have an account? Sign In
                </Text>
              </TouchableOpacity>
            </MotiView>
          </View>
        </View>
      )}

      {step === 'goals' && (
        <GoalSelection onNext={handleGoalsSelected} />
      )}

      {step === 'aicsetup' && (
        <AICoachSetup onComplete={handleCoachSelected} />
      )}

      {step === 'dashboard' && (
        <Dashboard
          onOpenReflection={() => setStep('reflection')}
          onOpenVault={() => setStep('vault')}
          onOpenQibla={() => setStep('qibla')}
          onOpenBarakah={() => setStep('barakah')}
          onOpenSunnah={() => setStep('sunnah')}
          onOpenDhikr={() => setStep('dhikr')}
          onOpenAuth={() => setStep('auth')}
          onUpdateXP={handleUpdateXP}
          coachName={selectedCoach}
          userXP={userXP}
          userId={userId}
        />
      )}

      {step === 'reflection' && (
        <Reflection onBack={() => setStep('dashboard')} onUpdateXP={handleUpdateXP} coachName={selectedCoach} />
      )}

      {step === 'vault' && (
        <GrowthVault onBack={() => setStep('dashboard')} onOpenPaywall={() => setStep('paywall')} isPremium={isPremium} />
      )}

      {step === 'qibla' && (
        <QiblaFinder onBack={() => setStep('dashboard')} />
      )}

      {step === 'sunnah' && (
        <SunnahChecklist onBack={() => setStep('dashboard')} onUpdateXP={handleUpdateXP} userId={userId} />
      )}

      {step === 'dhikr' && (
        <DhikrCounter onBack={() => setStep('dashboard')} onUpdateXP={handleUpdateXP} />
      )}

      {step === 'barakah' && (
        <BarakahTable
          onBack={() => setStep('dashboard')}
          onOpenPaywall={() => setStep('paywall')}
          onLogout={handleLogout}
          userXP={userXP}
          userId={userId}
        />
      )}

      {step === 'auth' && (
        <AuthScreen onBack={() => setStep('dashboard')} onAuthSuccess={handleAuthSuccess} />
      )}

      {step === 'paywall' && (
        <PremiumPaywall
          onBack={() => setStep('dashboard')}
          isPremium={isPremium}
          trialUsed={trialUsed}
          userId={userId}
          onOpenAuth={() => setStep('auth')}
          onOpenCustomerCenter={() => setStep('customer_center')}
          onSubscribe={async () => {
            setStep('dashboard');
          }}
        />
      )}

      {step === 'customer_center' && (
        <CustomerCenterScreen onBack={() => setStep('dashboard')} />
      )}
    </View>
  );
}
