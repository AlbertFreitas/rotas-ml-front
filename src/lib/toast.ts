import { toast } from 'sonner';
import type { FeedbackMessage } from '../constants/feedbackMessages';
import { SYSTEM_MESSAGES } from '../constants/feedbackMessages';
import { getFriendlyErrorMessage } from '../utils/errorMessages';

type ToastId = string | number;

const resolveDescription = (description?: string) => (description && description.trim() ? description : undefined);

export const showSuccess = (message: FeedbackMessage, duration = 3600): ToastId =>
  toast.success(message.title, {
    description: resolveDescription(message.description),
    duration,
  });

export const showError = (message: FeedbackMessage, duration = 5600): ToastId =>
  toast.error(message.title, {
    description: resolveDescription(message.description),
    duration,
  });

export const showWarning = (message: FeedbackMessage, duration = 5000): ToastId =>
  toast.warning(message.title, {
    description: resolveDescription(message.description),
    duration,
  });

export const showInfo = (message: FeedbackMessage, duration = 4200): ToastId =>
  toast.info(message.title, {
    description: resolveDescription(message.description),
    duration,
  });

export const showLoading = (message: FeedbackMessage): ToastId =>
  toast.loading(message.title, {
    description: resolveDescription(message.description),
    duration: Infinity,
  });

export const dismissToast = (toastId?: ToastId) => {
  if (toastId === undefined) return;
  toast.dismiss(toastId);
};

export const showApiErrorToast = (error: unknown, fallback?: FeedbackMessage) => {
  const friendly = getFriendlyErrorMessage(error, fallback ?? SYSTEM_MESSAGES.unknownError);
  return showError(friendly);
};
