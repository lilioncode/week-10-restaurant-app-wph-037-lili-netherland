import type {
  MyOrderQueryParams,
  RestoQueryParams,
  SearchRestoParams,
} from '@/types';

export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    profile: () => [...queryKeys.auth.all, 'profile'] as const,
  },
  resto: {
    all: ['resto'] as const,
    list: (params?: RestoQueryParams) =>
      [...queryKeys.resto.all, 'list', params ?? {}] as const,
    bestseller: (params?: Pick<RestoQueryParams, 'page' | 'limit'>) =>
      [...queryKeys.resto.all, 'bestseller', params ?? {}] as const,
    nearby: (params?: Pick<RestoQueryParams, 'range' | 'limit'>) =>
      [...queryKeys.resto.all, 'nearby', params ?? {}] as const,
    recommended: () => [...queryKeys.resto.all, 'recommended'] as const,
    search: (params: SearchRestoParams) =>
      [...queryKeys.resto.all, 'search', params] as const,
    detail: (id: number | string) =>
      [...queryKeys.resto.all, 'detail', String(id)] as const,
  },
  cart: {
    all: ['cart'] as const,
  },
  order: {
    all: ['orders'] as const,
    myOrders: (params?: MyOrderQueryParams) =>
      [...queryKeys.order.all, 'my-orders', params ?? {}] as const,
  },
};
