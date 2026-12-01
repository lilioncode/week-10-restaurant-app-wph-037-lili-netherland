import type { Pagination } from './api';

export interface PriceRange {
  min: number;
  max: number;
}

export interface Coordinates {
  lat: number;
  long: number;
}

export interface MenuItem {
  id: number;
  foodName: string;
  price: number;
  type: 'food' | 'drink' | string;
  image: string | null;
}

export interface Restaurant {
  id: number;
  name: string;
  star: number;
  place: string;
  logo: string | null;
  images: string[];
  category?: string;
  reviewCount: number;
  menuCount: number;
  priceRange?: PriceRange;
  distance?: number | null;
}

export interface RecommendedRestaurant {
  id: number;
  name: string;
  star: number;
  place: string;
  lat: number | null;
  long: number | null;
  logo: string | null;
  images: string[];
  category?: string;
  reviewCount: number;
  sampleMenus: MenuItem[];
  isFrequentlyOrdered: boolean;
  distance?: number | null;
}

export interface RestaurantReview {
  id: number;
  star: number;
  comment: string;
  createdAt: string;
  user?: {
    id: number;
    name: string;
    avatar: string | null;
  };
}

export interface RestaurantDetail {
  id: number;
  name: string;
  star: number;
  averageRating: number;
  place: string;
  coordinates?: Coordinates;
  distance?: number | null;
  logo: string | null;
  images: string[];
  category?: string;
  totalMenus: number;
  totalReviews: number;
  menus: MenuItem[];
  reviews?: RestaurantReview[];
}

export interface RestaurantListData {
  restaurants: Restaurant[];
  pagination: Pagination;
}

export interface NearbyRestaurantData {
  restaurants: Restaurant[];
}

export interface RecommendedRestaurantData {
  recommendations: RecommendedRestaurant[];
}

export interface RestoQueryParams {
  page?: number;
  limit?: number;
  location?: string;
  range?: number;
  priceMin?: number;
  priceMax?: number;
  rating?: number;
  category?: string;
}

export interface SearchRestoParams {
  q?: string;
  page?: number;
  limit?: number;
}
