import logger from '../logger';
import { client } from './client';

export async function moderateContent(text: string): Promise<boolean> {
  if (!client) return true; // Skip moderation if OpenAI is not available

  try {
    const response = await client.moderations.create({ input: text });
    return !response.results[0].flagged;
  } catch (error) {
    logger.error('OpenAI moderation error', { error });
    return true; // Allow content if moderation fails
  }
}
