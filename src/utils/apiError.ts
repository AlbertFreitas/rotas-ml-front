import type { FeedbackMessage } from '../constants/feedbackMessages';
import { getFriendlyErrorMessage } from './errorMessages';

export const getUserErrorMessage = (error: unknown, fallbackMessage: string): string => {
  const fallback: FeedbackMessage = { title: fallbackMessage };
  const friendly = getFriendlyErrorMessage(error, fallback);
  return friendly.description ? `${friendly.title} ${friendly.description}` : friendly.title;
};
