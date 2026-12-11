export type NavSection = 'home' | 'shop' | 'collections' | 'about';

export type ProductCategory =
  | 'all'
  | 'outerwear'
  | 'hoodies'
  | 'knitwear'
  | 'tees'
  | 'pants'
  | 'shoes'
  | 'accessories';

export type CollectionId = 'all' | 'fw25' | 'utility' | 'core';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export type SwatchToneClass =
  | 'tone-obsidian'
  | 'tone-graphite'
  | 'tone-sand'
  | 'tone-chalk'
  | 'tone-ash';

export interface ColorVariant {
  id: string;
  name: string;
  swatchClass: string;
  toneClass: SwatchToneClass;
}

export interface ProductSize {
  label: string;
  inStock: boolean;
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  collection: Exclude<CollectionId, 'all'>;
  collectionLabel: string;
  price: number;
  isNew: boolean;
  featured: boolean;
  image: string;
  imageAlt: string;
  cardImageClass: string;
  fullImageClass: string;
  detailImageClass: string;
  colors: ColorVariant[];
  sizes: ProductSize[];
  sizeGuideType: 'tops' | 'bottoms' | 'shoes' | 'headwear' | 'bags';
  description: string;
  fit: string;
  composition: string;
  care: string;
  sku: string;
}

export interface CartItem {
  key: string;
  productId: string;
  colorId: string;
  size: string;
  quantity: number;
}

export type PaymentMethod = 'card' | 'cod';

export interface CustomerProfile {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
}

export interface OrderLineItem {
  productId: string;
  name: string;
  colorName: string;
  size: string;
  unitPrice: number;
  quantity: number;
  image: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  status: string;
  items: OrderLineItem[];
  subtotal: number;
  discount: number;
  promoCode: string | null;
  shipping: number;
  total: number;
  paymentMethod: PaymentMethod;
  customer: CustomerProfile;
}

export interface CollectionMeta {
  id: Exclude<CollectionId, 'all'>;
  index: string;
  code: string;
  title: string;
  season: string;
  description: string;
  materialNote: string;
  image: string;
  imageAlt: string;
  imageClass: string;
}
