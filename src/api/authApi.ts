import { http } from '../lib/http';
import type { AuthResponse } from '../types/api';

export const loginWithFirebaseToken = async (idToken: string): Promise<AuthResponse> => {
  const { data } = await http.post<AuthResponse>('/auth/firebase/login', { idToken });
  return data;
};

export const loginDemo = async (): Promise<AuthResponse> => {
  const { data } = await http.post<AuthResponse>('/auth/demo/login');
  return data;
};

export const getMe = async (): Promise<AuthResponse['user']> => {
  const { data } = await http.get<AuthResponse['user']>('/auth/me');
  return data;
};
