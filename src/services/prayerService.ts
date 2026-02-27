export interface PrayerTimes {
    Fajr: string;
    Sunrise: string;
    Dhuhr: string;
    Asr: string;
    Maghrib: string;
    Isha: string;
}

export const fetchPrayerTimes = async (latitude: number, longitude: number): Promise<PrayerTimes> => {
    try {
        const response = await fetch(
            `https://api.aladhan.com/v1/timings?latitude=${latitude}&longitude=${longitude}&method=2`
        );
        const json = await response.json();
        return json.data.timings;
    } catch (error) {
        console.error('Error fetching prayer times:', error);
        // Return mock data on failure
        return {
            Fajr: "05:15",
            Sunrise: "06:40",
            Dhuhr: "12:30",
            Asr: "15:45",
            Maghrib: "18:20",
            Isha: "19:45"
        };
    }
};
