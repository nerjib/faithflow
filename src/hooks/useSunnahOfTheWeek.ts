import { useState, useEffect } from 'react';
import { UserService } from '../services/userService';
import { SunnahItem, WEEKLY_SUNNAH_ITEMS } from '../constants/sunnahData';

export const useSunnahOfTheWeek = (): SunnahItem | null => {
    const [sunnah, setSunnah] = useState<SunnahItem | null>(null);

    useEffect(() => {
        const fetchWeekly = async () => {
            try {
                const data = await UserService.getWeeklySunnah();
                setSunnah(data);
            } catch (e) {
                console.warn('Backend Sunnah fetch failed, falling back to local wisdom.');
                // Fallback to local logic for offline/guest resilience
                const now = new Date();
                const startOfYear = new Date(now.getFullYear(), 0, 1);
                const diff = now.getTime() - startOfYear.getTime();
                const oneWeek = 1000 * 60 * 60 * 24 * 7;
                const weekNumber = Math.floor(diff / oneWeek);
                const index = weekNumber % WEEKLY_SUNNAH_ITEMS.length;
                setSunnah(WEEKLY_SUNNAH_ITEMS[index]);
            }
        };
        fetchWeekly();
    }, []);

    return sunnah;
};
