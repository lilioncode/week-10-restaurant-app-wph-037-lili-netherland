import { apiClient } from './axios';
import type {
  ApiResponse,
  AuthResponseData,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
  User,
} from '@/types';

export const authApi = {
  login: async (payload: LoginPayload): Promise<AuthResponseData> => {
    const { data } = await apiClient.post<ApiResponse<AuthResponseData>>(
      '/auth/login',
      payload
    );
    return data.data;
  },

  register: async (payload: RegisterPayload): Promise<AuthResponseData> => {
    const { data } = await apiClient.post<ApiResponse<AuthResponseData>>(
      '/auth/register',
      payload
    );
    return data.data;
  },

  getProfile: async (): Promise<User> => {
    const { data } = await apiClient.get<ApiResponse<User>>('/auth/profile');
    return data.data;
  },

  updateProfile: async (payload: UpdateProfilePayload): Promise<User> => {
    const { data } = await apiClient.put<ApiResponse<User>>(
      '/auth/profile',
      payload
    );
    return data.data;
  },
};
