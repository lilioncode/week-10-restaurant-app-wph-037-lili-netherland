import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { cartApi, getApiErrorMessage } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import type { AddToCartPayload } from '@/types';
import { queryKeys } from './keys';

export function useCart() {
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);

  return useQuery({
    queryKey: queryKeys.cart.all,
    queryFn: () => cartApi.getCart(),
    enabled: hasHydrated && Boolean(token),
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AddToCartPayload) => cartApi.addItem(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
      toast.success('Item added to cart.');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to add item to cart.'));
    },
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      cartItemId,
      quantity,
    }: {
      cartItemId: number;
      quantity: number;
    }) => cartApi.updateItem(cartItemId, { quantity }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update item quantity.'));
    },
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (cartItemId: number) => cartApi.removeItem(cartItemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
      toast.success('Item removed from cart.');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to remove item.'));
    },
  });
}

export function useClearCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => cartApi.clearCart(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
      toast.success('Cart cleared.');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to clear cart.'));
    },
  });
}
