import { apiClient } from './axios';
import type {
  AddToCartPayload,
  ApiResponse,
  CartItemResponseData,
  CartResponseData,
  UpdateCartItemPayload,
} from '@/types';

export const cartApi = {
  getCart: async (): Promise<CartResponseData> => {
    const { data } =
      await apiClient.get<ApiResponse<CartResponseData>>('/cart');
    return data.data;
  },

  addItem: async (payload: AddToCartPayload): Promise<CartItemResponseData> => {
    const { data } = await apiClient.post<ApiResponse<CartItemResponseData>>(
      '/cart',
      payload
    );
    return data.data;
  },

  updateItem: async (
    cartItemId: number,
    payload: UpdateCartItemPayload
  ): Promise<CartItemResponseData> => {
    const { data } = await apiClient.put<ApiResponse<CartItemResponseData>>(
      `/cart/${cartItemId}`,
      payload
    );
    return data.data;
  },

  removeItem: async (cartItemId: number): Promise<{ message: string }> => {
    const { data } = await apiClient.delete<ApiResponse<null>>(
      `/cart/${cartItemId}`
    );
    return { message: data.message };
  },

  clearCart: async (): Promise<{ message: string }> => {
    const { data } = await apiClient.delete<ApiResponse<null>>('/cart');
    return { message: data.message };
  },
};
