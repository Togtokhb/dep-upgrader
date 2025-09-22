import { OpenAI } from 'openai';

// Initialize OpenAI client as private constant if API key is available
export const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;
