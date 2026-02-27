import { Request, Response } from 'express';
import axios from 'axios';
import dotenv from 'dotenv';
import multer from 'multer';
import FormData from 'form-data';
import fs from 'fs';

dotenv.config();

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_BASE_URL = 'https://api.openai.com/v1';

// Setup multer for temporary file storage
const upload = multer({ dest: 'uploads/' });
export const uploadMiddleware = upload.single('file');

export const generateGuidance = async (req: Request, res: Response) => {
    const { thought, coachName } = req.body;

    if (!OPENAI_API_KEY) {
        return res.json({
            content: "MasyaAllah, your reflection shows deep sincerity. Continue to walk this path with patience and gratitude. (Backend Fallback)"
        });
    }

    try {
        const response = await axios.post(`${OPENAI_BASE_URL}/chat/completions`, {
            model: 'gpt-3.5-turbo',
            messages: [
                {
                    role: 'system',
                    content: `You are ${coachName}, a wise, empathetic, and spiritually grounded spiritual mentor in the FaithFlow application. 
                    Your goal is to provide concise, prophetic wisdom based on the user's gratitude reflection. 
                    Keep your responses under 3 sentences. 
                    Include a short reference to a Sunnah, Quranic concept, or spiritual practice (like Muraqaba or Shukr) where relevant.`
                },
                { role: 'user', content: `Here is my gratitude reflection: "${thought}"` }
            ],
            temperature: 0.7,
            max_tokens: 150
        }, {
            headers: {
                'Authorization': `Bearer ${OPENAI_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });

        res.json({ content: response.data.choices[0].message.content.trim() });
    } catch (error) {
        console.error('AI Proxy Error (Guidance):', error);
        res.status(500).json({ error: 'The AI coach is currently in deep meditation. Please try again later.' });
    }
};

export const transcribeAudio = async (req: Request, res: Response) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No audio file provided.' });
    }

    if (!OPENAI_API_KEY) {
        return res.status(500).json({ error: 'OpenAI API Key not configured on backend.' });
    }

    try {
        const formData = new FormData();
        formData.append('file', fs.createReadStream(req.file.path), {
            filename: req.file.originalname,
            contentType: req.file.mimetype,
        });
        formData.append('model', 'whisper-1');

        const response = await axios.post(`${OPENAI_BASE_URL}/audio/transcriptions`, formData, {
            headers: {
                ...formData.getHeaders(),
                'Authorization': `Bearer ${OPENAI_API_KEY}`,
            },
        });

        // Clean up the temporary file
        fs.unlinkSync(req.file.path);

        res.json({ text: response.data.text });
    } catch (error: any) {
        console.error('AI Proxy Error (Transcription):', error.response?.data || error.message);

        // Clean up even on error
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({ error: 'The Whispering Well is currently dry. Please try again later.' });
    }
};
