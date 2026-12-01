import { apiClient } from './axios';
import type {
  ApiResponse,
  NearbyRestaurantData,
  RecommendedRestaurantData,
  RestaurantDetail,
  RestaurantListData,
  RestoQueryParams,
  SearchRestoParams,
} from '@/types';

function cleanParams<T extends object>(
  params?: T
): Record<string, string | number> {
  if (!params) return {};
  const cleaned: Record<string, string | number> = {};

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value as string | number;
    }
  }

  return cleaned;
}

export const restoApi = {
  getAll: async (params?: RestoQueryParams): Promise<RestaurantListData> => {
    const { data } = await apiClient.get<ApiResponse<RestaurantListData>>(
      '/resto',
      { params: cleanParams(params) }
    );
    return data.data;
  },

  getBestSellers: async (
    params?: Pick<RestoQueryParams, 'page' | 'limit'>
  ): Promise<RestaurantListData> => {
    const { data } = await apiClient.get<ApiResponse<RestaurantListData>>(
      '/resto/bestseller',
      { params: cleanParams(params) }
    );
    return data.data;
  },

  getNearby: async (
    params?: Pick<RestoQueryParams, 'range' | 'limit'>
  ): Promise<NearbyRestaurantData> => {
    const { data } = await apiClient.get<ApiResponse<NearbyRestaurantData>>(
      '/resto/nearby',
      { params: cleanParams(params) }
    );
    return data.data;
  },

  getRecommended: async (): Promise<RecommendedRestaurantData> => {
    const { data } =
      await apiClient.get<ApiResponse<RecommendedRestaurantData>>(
        '/resto/recommended'
      );
    return data.data;
  },

  search: async (params: SearchRestoParams): Promise<RestaurantListData> => {
    const { data } = await apiClient.get<ApiResponse<RestaurantListData>>(
      '/resto/search',
      { params: cleanParams(params) }
    );
    return data.data;
  },

  getDetail: async (
    id: number | string,
    params?: { limitMenu?: number; limitReview?: number }
  ): Promise<RestaurantDetail> => {
    const { data } = await apiClient.get<ApiResponse<RestaurantDetail>>(
      `/resto/${id}`,
      { params: cleanParams(params) }
    );
    return data.data;
  },
};
