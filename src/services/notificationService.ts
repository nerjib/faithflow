import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

export const requestNotificationPermissions = async () => {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }
    return finalStatus === 'granted';
};

export const schedulePrayerNotification = async (prayerName: string, time: string) => {
    const [hours, minutes] = time.split(':').map(Number);

    const trigger = new Date();
    trigger.setHours(hours);
    trigger.setMinutes(minutes);
    trigger.setSeconds(0);

    // If time has already passed today, schedule for tomorrow
    if (trigger < new Date()) {
        trigger.setDate(trigger.getDate() + 1);
    }

    await Notifications.scheduleNotificationAsync({
        content: {
            title: `Time for ${prayerName}`,
            body: `Align your heart. It's time for ${prayerName} prayer.`,
            sound: true,
        },
        trigger,
    });
};

export const cancelAllNotifications = async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
};
