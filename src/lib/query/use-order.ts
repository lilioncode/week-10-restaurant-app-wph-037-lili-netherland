import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getApiErrorMessage, orderApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import type { CheckoutPayload, MyOrderQueryParams } from '@/types';
import { queryKeys } from './keys';

export function useMyOrders(params?: MyOrderQueryParams) {
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);

  return useQuery({
    queryKey: queryKeys.order.myOrders(params),
    queryFn: () => orderApi.getMyOrders(params),
    enabled: hasHydrated && Boolean(token),
  });
}

export function useCheckout() {
  const queryClient = useQueryClient();
  const setLastTransaction = useUiStore((state) => state.setLastTransaction);

  return useMutation({
    mutationFn: (payload: CheckoutPayload) => orderApi.checkout(payload),
    onSuccess: (data) => {
      setLastTransaction(data.transaction);
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.order.all });
      toast.success('Order placed successfully!');
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, 'Checkout failed. Please try again.')
      );
    },
  });
}
