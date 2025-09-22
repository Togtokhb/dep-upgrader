import logger from '../logger';
import { client } from './client';

export async function summarizeChanges(changes: string): Promise<string> {
  if (!client) return changes; // Return original text if OpenAI is not available

  try {
    const response = await client.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: 'You are a helpful assistant that summarizes dependency changes.' },
        { role: 'user', content: changes }
      ],
      max_tokens: 250,
      temperature: 0.5
    });
    return response.choices[0].message?.content || '';
  } catch (error) {
    logger.error('OpenAI summarization error', { error });
    return changes; // Return original text if API call fails
  }
}
