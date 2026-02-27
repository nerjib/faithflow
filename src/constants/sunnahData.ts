export interface SunnahItem {
    id: string;
    title: string;
    description?: string;
    category: 'Morning' | 'Prayer' | 'Evening' | 'General' | 'Weekly';
    xp: number;
    hadith?: string;
}

export const DAILY_SUNNAH_ITEMS: SunnahItem[] = [
    { id: '1', title: 'Morning Adhkar', category: 'Morning', xp: 50 },
    { id: '2', title: 'Siwak before Prayer', category: 'Prayer', xp: 20 },
    { id: '3', title: 'Dhuha Prayer', category: 'Morning', xp: 100 },
    { id: '4', title: 'Sunnah before Fajr', category: 'Prayer', xp: 40 },
    { id: '5', title: 'Smiling at others', category: 'General', xp: 30 },
    { id: '6', title: 'Drinking water sitting down', category: 'General', xp: 15 },
    { id: '7', title: 'Reading Al-Mulk', category: 'Evening', xp: 80 },
    { id: '8', title: 'Sleeping on right side', category: 'Evening', xp: 25 },
];

export const WEEKLY_SUNNAH_ITEMS: SunnahItem[] = [
    {
        id: 'w1',
        title: 'Revive a Sunnah of Eating',
        description: 'Invite a friend or neighbor over for a meal this week.',
        category: 'Weekly',
        xp: 250,
        hadith: '"The best of you are those who feed others." (Ahmad)'
    },
    {
        id: 'w2',
        title: 'Spreading Salam',
        description: 'Be the first to say Salam to everyone you meet this week, including those you don\'t know.',
        category: 'Weekly',
        xp: 200,
        hadith: '"Spread Peace (Salam) and you will be safe." (Al-Adab Al-Mufrad)'
    },
    {
        id: 'w3',
        title: 'Visit the Sick',
        description: 'Take 15 minutes to visit a family member or friend who is feeling unwell.',
        category: 'Weekly',
        xp: 300,
        hadith: '"When a Muslim visits a sick Muslim at dawn, seventy thousand angels pray for him until evening." (Tirmidhi)'
    },
    {
        id: 'w4',
        title: 'The Gift of Giving',
        description: 'Give a small, thoughtful gift to someone you love "just because".',
        category: 'Weekly',
        xp: 200,
        hadith: '"Give gifts and you will love one another." (Al-Bukhari)'
    },
];
