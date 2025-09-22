import { generateChangelog } from './changelog';
import { moderateContent } from './moderation';
import { summarizeChanges } from './summary';

// Group OpenAI-related functions in a single object
export const openai = {
  generateChangelog,
  moderateContent,
  summarizeChanges
};
