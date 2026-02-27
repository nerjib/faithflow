/**
 * AI Service for FaithFlow
 * Handles communication with OpenAI-compatible APIs for spiritual guidance.
 */

import { Platform } from 'react-native';

const BASE_URL = Platform.select({
    ios: 'http://localhost:5008',
    android: 'http://10.0.2.2:5008', // Update if using physical device
    default: 'http://localhost:5008',
});

const AI_API_URL = `${BASE_URL}/api/ai`;

export const generateSpiritualGuidance = async (thought: string, coachName: string): Promise<string> => {
    try {
        const response = await fetch(`${AI_API_URL}/guidance`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                thought,
                coachName
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || 'Failed to connect to the Wisdom Well.');
        }

        const data = await response.json();
        return data.content;
    } catch (error: any) {
        console.error('AI Service Error:', error);
        // Return a fallback message if the API fails
        return `MasyaAllah, your reflection shows deep sincerity. This aligns perfectly with the Sunnah of mindfulness. How did this realization make you feel? (Note: External wisdom link unavailable, reflecting internally.)`;
    }
};

export const transcribeAudio = async (uri: string): Promise<string> => {
    try {
        const formData = new FormData();
        // @ts-ignore - FormData expects a specific type for files in React Native
        formData.append('file', {
            uri,
            type: 'audio/m4a',
            name: 'typing_reflection.m4a',
        });
        formData.append('model', 'whisper-1');

        const response = await fetch(`${AI_API_URL}/transcribe`, {
            method: 'POST',
            headers: {
                'Content-Type': 'multipart/form-data',
            },
            body: formData,
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || 'The Whispering Well is dry.');
        }

        const data = await response.json();
        return data.text;
    } catch (error: any) {
        console.error('Transcription Error:', error);
        throw error;
    }
};
