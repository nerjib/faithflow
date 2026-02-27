export const SUBSCRIPTION_CONFIG = {
    plans: {
        monthly: {
            id: 'monthly_plan',
            name: 'Monthly Plan',
            price: '$5.99',
            period: '/mo',
            description: 'Full access, pay as you go',
        },
        yearly: {
            id: 'yearly_plan',
            name: 'Yearly Journey',
            price: '$49.99',
            period: '/yr',
            description: 'Save 16% annually',
            subText: '~$4.16/mo',
            isBestValue: true,
        },
    },
    features: [
        { id: 'ai', text: 'Deep AI Coach Insights' },
        { id: 'vault', text: 'Unlimited Growth Vault Access' },
        { id: 'xp', text: '3x Barakah XP Multiplier' },
        { id: 'ads', text: 'Ad-Free Spiritual Flow' },
    ],
    trialDays: 7,
};
