import type { CartItem, CustomerProfile, OrderRecord } from '../types/store';

const KEYS = {
  cart: 'noire_cart_v1',
  wishlist: 'noire_wishlist_v1',
  orders: 'noire_orders_v1',
  profile: 'noire_profile_v1',
  subscriber: 'noire_subscriber_v1',
} as const;

export const EMPTY_PROFILE: CustomerProfile = {
  fullName: '',
  phone: '',
  email: '',
  city: '',
  address: '',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or restricted iframe storage exceptions.
  }
}

export function loadCart(): CartItem[] {
  return readJson<CartItem[]>(KEYS.cart, []);
}

export function saveCart(items: CartItem[]): void {
  writeJson(KEYS.cart, items);
}

export function loadWishlist(): string[] {
  return readJson<string[]>(KEYS.wishlist, []);
}

export function saveWishlist(ids: string[]): void {
  writeJson(KEYS.wishlist, ids);
}

export function loadOrders(): OrderRecord[] {
  return readJson<OrderRecord[]>(KEYS.orders, []);
}

export function saveOrders(orders: OrderRecord[]): void {
  writeJson(KEYS.orders, orders);
}

export function loadProfile(): CustomerProfile {
  return { ...EMPTY_PROFILE, ...readJson<Partial<CustomerProfile>>(KEYS.profile, {}) };
}

export function saveProfile(profile: CustomerProfile): void {
  writeJson(KEYS.profile, profile);
}

export function loadSubscriber(): string | null {
  return readJson<string | null>(KEYS.subscriber, null);
}

export function saveSubscriber(email: string): void {
  writeJson(KEYS.subscriber, email);
}
