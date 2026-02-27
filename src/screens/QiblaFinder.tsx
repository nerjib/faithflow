import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Dimensions, StyleSheet } from 'react-native';
import { MotiView } from 'moti';
import { Magnetometer } from 'expo-sensors';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Compass as CompassIcon, Navigation, MapPin, Info } from 'lucide-react-native';
import { GlassCard } from '../components/GlassCard';

const { width } = Dimensions.get('window');

interface QiblaFinderProps {
    onBack: () => void;
}

export const QiblaFinder = ({ onBack }: QiblaFinderProps) => {
    const [magnetometer, setMagnetometer] = useState(0);
    const [qiblaDir, setQiblaDir] = useState(0);
    const [location, setLocation] = useState<Location.LocationObject | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        (async () => {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setErrorMsg('Permission to access location was denied');
                return;
            }

            let loc = await Location.getCurrentPositionAsync({});
            setLocation(loc);
            calculateQibla(loc.coords.latitude, loc.coords.longitude);
        })();

        const subscription = Magnetometer.addListener((data) => {
            let angle = Math.atan2(data.y, data.x) * (180 / Math.PI);
            if (angle < 0) angle += 360;
            setMagnetometer(angle);
        });

        Magnetometer.setUpdateInterval(100);

        return () => {
            subscription.remove();
        };
    }, []);

    const calculateQibla = (lat: number, lon: number) => {
        const phiK = (21.4225 * Math.PI) / 180.0;
        const lambdaK = (39.8261 * Math.PI) / 180.0;
        const phi = (lat * Math.PI) / 180.0;
        const lambda = (lon * Math.PI) / 180.0;
        const psi =
            (180.0 / Math.PI) *
            Math.atan2(
                Math.sin(lambdaK - lambda),
                Math.cos(phi) * Math.tan(phiK) - Math.sin(phi) * Math.cos(lambdaK - lambda)
            );
        setQiblaDir(psi < 0 ? psi + 360 : psi);
    };

    const needleRotation = (qiblaDir - magnetometer + 360) % 360;
    const isAligned = Math.abs(needleRotation) < 5 || Math.abs(needleRotation - 360) < 5;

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
                <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-xl">
                    Qibla Finder
                </Text>
                <View className="w-10" />
            </View>

            <View className="flex-1 items-center justify-center px-8">
                {/* Alignment Indicator */}
                <MotiView
                    animate={{
                        opacity: isAligned ? 1 : 0.3,
                        scale: isAligned ? 1.1 : 1
                    }}
                    className="mb-10 items-center"
                >
                    <Text style={{ fontFamily: 'Outfit-Bold' }} className={`text-2xl ${isAligned ? 'text-primary' : 'text-white/40'}`}>
                        {isAligned ? 'Perfectly Aligned' : 'Rotate to Mecca'}
                    </Text>
                    <View className={`h-1 w-20 mt-2 rounded-full ${isAligned ? 'bg-primary' : 'bg-white/10'}`} />
                </MotiView>

                {/* Compass Visualization */}
                <View className="relative items-center justify-center">
                    {/* Compass Ring */}
                    <MotiView
                        animate={{ rotate: `-${magnetometer}deg` }}
                        className="w-80 h-80 rounded-full border-4 border-white/5 items-center justify-center"
                    >
                        {/* Cardinal Points */}
                        <Text className="absolute top-4 text-white/40 font-bold">N</Text>
                        <Text className="absolute bottom-4 text-white/40 font-bold">S</Text>
                        <Text className="absolute right-4 text-white/40 font-bold">E</Text>
                        <Text className="absolute left-4 text-white/40 font-bold">W</Text>

                        {/* Inner Ring */}
                        <View className="w-64 h-64 rounded-full border border-white/10" />
                    </MotiView>

                    {/* Qibla Needle */}
                    <MotiView
                        animate={{ rotate: `${qiblaDir - magnetometer}deg` }}
                        transition={{ type: 'spring', damping: 20 }}
                        className="absolute items-center justify-center"
                        style={{ width: 300, height: 300 }}
                    >
                        {/* The Kaaba Icon needle */}
                        <View className="items-center">
                            <View className="w-1 h-32 bg-primary rounded-full mb-[-20]" style={{ opacity: isAligned ? 1 : 0.5 }} />
                            <View className="bg-primary p-4 rounded-2xl shadow-[0_0_20px_#F59E0B]">
                                <Navigation color="white" size={32} fill="white" />
                            </View>
                        </View>
                    </MotiView>

                    {/* Center Point */}
                    <View className="absolute bg-[#020617] w-12 h-12 rounded-full border-2 border-primary items-center justify-center">
                        <View className="bg-primary w-3 h-3 rounded-full" />
                    </View>
                </View>

                {/* Info Cards */}
                <View className="flex-row mt-20 space-x-4">
                    <GlassCard className="flex-1 p-5 items-center border-white/5">
                        <MapPin color="#F59E0B" size={20} />
                        <Text className="text-white/40 text-[10px] uppercase font-bold mt-2">Distance</Text>
                        <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-md">4,230 km</Text>
                    </GlassCard>
                    <GlassCard className="flex-1 p-5 items-center border-white/5">
                        <CompassIcon color="#F59E0B" size={20} />
                        <Text className="text-white/40 text-[10px] uppercase font-bold mt-2">Bearing</Text>
                        <Text style={{ fontFamily: 'Outfit-Bold' }} className="text-white text-md">{Math.round(qiblaDir)}°</Text>
                    </GlassCard>
                </View>
            </View>

            {/* Footer Hint */}
            <View className="px-8 pb-12 flex-row items-center justify-center space-x-3">
                <Info color="rgba(255,255,255,0.2)" size={16} />
                <Text className="text-white/20 text-xs">Keep your phone flat for best results</Text>
            </View>
        </View>
    );
};
