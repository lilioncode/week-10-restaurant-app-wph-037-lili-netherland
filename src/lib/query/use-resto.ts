import { useQuery } from '@tanstack/react-query';
import { restoApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import type { RestoQueryParams, SearchRestoParams } from '@/types';
import { queryKeys } from './keys';

export function useRestos(params?: RestoQueryParams, enabled = true) {
  return useQuery({
    queryKey: queryKeys.resto.list(params),
    queryFn: () => restoApi.getAll(params),
    enabled,
  });
}

export function useBestSellerRestos(
  params?: Pick<RestoQueryParams, 'page' | 'limit'>,
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.resto.bestseller(params),
    queryFn: () => restoApi.getBestSellers(params),
    enabled,
  });
}

export function useNearbyRestos(
  params?: Pick<RestoQueryParams, 'range' | 'limit'>,
  enabled = true
) {
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);

  return useQuery({
    queryKey: queryKeys.resto.nearby(params),
    queryFn: () => restoApi.getNearby(params),
    enabled: enabled && hasHydrated && Boolean(token),
    retry: false,
  });
}

export function useRecommendedRestos(enabled = true) {
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);

  return useQuery({
    queryKey: queryKeys.resto.recommended(),
    queryFn: () => restoApi.getRecommended(),
    enabled: enabled && hasHydrated && Boolean(token),
  });
}

export function useSearchRestos(params: SearchRestoParams, enabled = true) {
  const hasKeyword = Boolean(params.q?.trim());

  return useQuery({
    queryKey: queryKeys.resto.search(params),
    queryFn: () => restoApi.search(params),
    enabled: enabled && hasKeyword,
  });
}

export function useRestoDetail(
  id: number | string,
  params?: { limitMenu?: number; limitReview?: number }
) {
  return useQuery({
    queryKey: queryKeys.resto.detail(id),
    queryFn: () => restoApi.getDetail(id, params),
    enabled: Boolean(id),
  });
}
