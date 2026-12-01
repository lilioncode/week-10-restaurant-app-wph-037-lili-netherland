import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Order } from '@/types';

interface DeliveryAddressState {
  address: string;
  phone: string;
}

interface UiState {
  deliveryInfo: DeliveryAddressState;
  lastTransaction: Order | null;
  selectedCheckoutRestaurantId: number | null;
  setDeliveryInfo: (info: DeliveryAddressState) => void;
  setLastTransaction: (order: Order | null) => void;
  setSelectedCheckoutRestaurantId: (id: number | null) => void;
  resetCheckoutState: () => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      deliveryInfo: {
        address: 'Jl. Sudirman No. 25, Jakarta Pusat, 10220',
        phone: '',
      },
      lastTransaction: null,
      selectedCheckoutRestaurantId: null,

      setDeliveryInfo: (info) => set({ deliveryInfo: info }),

      setLastTransaction: (order) => set({ lastTransaction: order }),

      setSelectedCheckoutRestaurantId: (id) =>
        set({ selectedCheckoutRestaurantId: id }),

      resetCheckoutState: () => set({ selectedCheckoutRestaurantId: null }),
    }),
    {
      name: 'foody-ui-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        deliveryInfo: state.deliveryInfo,
        lastTransaction: state.lastTransaction,
        selectedCheckoutRestaurantId: state.selectedCheckoutRestaurantId,
      }),
    }
  )
);
