export interface CartRestaurantInfo {
  id: number;
  name: string;
  logo: string | null;
}

export interface CartMenuInfo {
  id: number;
  foodName: string;
  price: number;
  type: string;
  image: string | null;
}

export interface CartItem {
  id: number;
  menu: CartMenuInfo;
  quantity: number;
  itemTotal: number;
}

export interface CartItemDetail extends CartItem {
  restaurant: CartRestaurantInfo;
}

export interface CartRestaurantGroup {
  restaurant: CartRestaurantInfo;
  items: CartItem[];
  subtotal: number;
}

export interface CartSummary {
  totalItems: number;
  totalPrice: number;
  restaurantCount: number;
}

export interface CartResponseData {
  cart: CartRestaurantGroup[];
  summary: CartSummary;
}

export interface CartItemResponseData {
  cartItem: CartItemDetail;
}

export interface AddToCartPayload {
  restaurantId: number;
  menuId: number;
  quantity: number;
}

export interface UpdateCartItemPayload {
  quantity: number;
}
