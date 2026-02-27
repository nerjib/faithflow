import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { fetchPrayerTimes, PrayerTimes } from '../services/prayerService';

export const usePrayerData = () => {
    const [timings, setTimings] = useState<PrayerTimes | null>(null);
    const [location, setLocation] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setLoading(false);
                return;
            }

            let loc = await Location.getCurrentPositionAsync({});
            const times = await fetchPrayerTimes(loc.coords.latitude, loc.coords.longitude);
            setTimings(times);

            // Reverse geocode
            let reverse = await Location.reverseGeocodeAsync(loc.coords);
            if (reverse.length > 0) {
                setLocation(`${reverse[0].city}, ${reverse[0].region}`);
            }

            setLoading(false);
        })();
    }, []);

    return { timings, location, loading };
};
