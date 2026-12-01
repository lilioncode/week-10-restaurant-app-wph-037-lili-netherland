import type { Pagination } from './api';
import type { CartRestaurantInfo } from './cart';

export type OrderStatus =
  | 'preparing'
  | 'on_the_way'
  | 'delivered'
  | 'done'
  | 'cancelled'
  | string;

export interface OrderPricing {
  subtotal: number;
  serviceFee: number;
  deliveryFee: number;
  totalPrice: number;
}

export interface OrderItem {
  menuId: number;
  menuName: string;
  price: number;
  quantity: number;
  itemTotal: number;
  image?: string | null;
}

export interface OrderRestaurantGroup {
  restaurant: CartRestaurantInfo;
  items: OrderItem[];
  subtotal?: number;
}

export interface Order {
  id: number;
  transactionId: string;
  status: OrderStatus;
  paymentMethod: string;
  deliveryAddress: string;
  phone: string;
  notes?: string;
  createdAt?: string;
  pricing: OrderPricing;
  restaurants: OrderRestaurantGroup[];
}

export interface MyOrdersResponseData {
  orders: Order[];
  pagination?: Pagination;
}

export interface CheckoutItemPayload {
  menuId: number;
  quantity: number;
}

export interface CheckoutRestaurantPayload {
  restaurantId: number;
  items: CheckoutItemPayload[];
}

export interface CheckoutPayload {
  restaurants: CheckoutRestaurantPayload[];
  deliveryAddress: string;
  phone: string;
  paymentMethod: string;
  notes?: string;
}

export interface CheckoutResponseData {
  transaction: Order;
}

export interface MyOrderQueryParams {
  status?: string;
  page?: number;
  limit?: number;
}
