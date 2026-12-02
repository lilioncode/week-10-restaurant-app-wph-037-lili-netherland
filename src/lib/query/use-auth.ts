import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { authApi, getApiErrorMessage } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import type {
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
} from '@/types';
import { queryKeys } from './keys';

export function useProfile() {
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const setUser = useAuthStore((state) => state.setUser);

  return useQuery({
    queryKey: queryKeys.auth.profile(),
    queryFn: async () => {
      const user = await authApi.getProfile();
      setUser(user);
      return user;
    },
    enabled: hasHydrated && Boolean(token),
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const setAuth = useAuthStore((state) => state.setAuth);

  return useMutation({
    mutationFn: (payload: LoginPayload & { rememberMe?: boolean }) =>
      authApi.login({ email: payload.email, password: payload.password }),
    onSuccess: (data, variables) => {
      setAuth(data.user, data.token, variables.rememberMe ?? true);
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.resto.all });
      toast.success('Welcome back! Login successful.');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Invalid email or password.'));
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  const setAuth = useAuthStore((state) => state.setAuth);

  return useMutation({
    mutationFn: (payload: RegisterPayload) => authApi.register(payload),
    onSuccess: (data) => {
      setAuth(data.user, data.token, true);
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.resto.all });
      toast.success('Account created successfully!');
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(
          error,
          'Registration failed. Please check your data.'
        )
      );
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) =>
      authApi.updateProfile(payload),
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      queryClient.setQueryData(queryKeys.auth.profile(), updatedUser);
      toast.success('Profile updated successfully.');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update profile.'));
    },
  });
}
