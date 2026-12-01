import { apiClient } from './axios';
import type {
  ApiResponse,
  CheckoutPayload,
  CheckoutResponseData,
  MyOrderQueryParams,
  MyOrdersResponseData,
} from '@/types';

export const orderApi = {
  getMyOrders: async (
    params?: MyOrderQueryParams
  ): Promise<MyOrdersResponseData> => {
    const cleanedParams: Record<string, string | number> = {};

    if (params?.status && params.status !== 'all') {
      cleanedParams.status = params.status;
    }
    if (params?.page) cleanedParams.page = params.page;
    if (params?.limit) cleanedParams.limit = params.limit;

    const { data } = await apiClient.get<ApiResponse<MyOrdersResponseData>>(
      '/order/my-order',
      { params: cleanedParams }
    );
    return data.data;
  },

  checkout: async (payload: CheckoutPayload): Promise<CheckoutResponseData> => {
    const { data } = await apiClient.post<ApiResponse<CheckoutResponseData>>(
      '/order/checkout',
      payload
    );
    return data.data;
  },
};
