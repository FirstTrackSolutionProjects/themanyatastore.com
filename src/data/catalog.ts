import type { Category, Product } from '../types';

/*
 * ManyataStore is a grocery store (Blinkit / BigBasket style), not a ready-food
 * delivery app. Ready-to-eat items are therefore never shown.
 *
 * Images:
 *   /images/categories/*  -> category icons
 *   /images/photos/*      -> lifestyle photos used for categories and products
 * To add a real packshot for a product, drop it in /public/images/products/
 * and set `imageUrl` on that product below.
 */

const EXCLUDED_NAMES = ['fruit', 'fruits', 'fresh fruit', 'fresh fruits'];

/** Set to true to hide footwear, garments, sports, mobile accessories and flowers. */
export const HIDE_NON_GROCERY_CATEGORIES = false;
const NON_GROCERY_KEYWORDS = ['footwear', 'garment', 'sports', 'mobile', 'flower'];

const isReadyToEat = (name: string) => name.toLowerCase().includes('ready');

const isNonGrocery = (name: string) => {
  const lower = name.toLowerCase();
  return NON_GROCERY_KEYWORDS.some((keyword) => lower.includes(keyword));
};

const isHiddenCategory = (name: string) => {
  const lower = name.toLowerCase().trim();
  if (EXCLUDED_NAMES.includes(lower) || isReadyToEat(lower)) return true;
  return HIDE_NON_GROCERY_CATEGORIES && isNonGrocery(lower);
};

export function filterStoreCategories(categories: Category[]): Category[] {
  return categories.filter((category) => !isHiddenCategory(category.name));
}

export function filterStoreProducts(products: Product[]): Product[] {
  return products.filter((product) => !product.category || !isHiddenCategory(product.category.name));
}

/** Product photo if present, otherwise the category image. */
export function productImage(product: Product): string | null {
  return product.imageUrl || product.category?.imageUrl || null;
}

export const LOCAL_CATEGORIES: Category[] = [
  { id: 1, name: 'Groceries', imageUrl: '/images/categories/groceries.webp' },
  { id: 2, name: 'Fresh Vegetables', imageUrl: '/images/categories/vegetables.webp' },
  { id: 3, name: 'Dairy', imageUrl: '/images/categories/dairy.webp' },
  { id: 4, name: 'Snacks', imageUrl: '/images/categories/snacks.webp' },
  { id: 5, name: 'Beverages', imageUrl: '/images/photos/snacks-beverages.webp' },
  { id: 6, name: 'Bakery', imageUrl: '/images/photos/bakery.webp' },
  { id: 7, name: 'Personal Care', imageUrl: '/images/photos/personal-care.webp' },
  { id: 8, name: 'Baby Care', imageUrl: '/images/categories/baby-care.webp' },
  { id: 9, name: 'Pharma & Wellness', imageUrl: '/images/categories/pharma.webp' },
  { id: 10, name: 'Household', imageUrl: null },
  { id: 11, name: 'Mobile Accessories', imageUrl: '/images/categories/mobile-accessories.webp' },
  { id: 12, name: 'Footwear', imageUrl: '/images/categories/footwear.webp' },
  { id: 13, name: 'Garments', imageUrl: '/images/categories/garments.webp' },
  { id: 14, name: 'Sports Stuff', imageUrl: '/images/categories/sports.webp' },
  { id: 15, name: 'Flowers', imageUrl: '/images/categories/flowers.webp' },
];

const CATEGORY_BY_ID = new Map(LOCAL_CATEGORIES.map((category) => [category.id, category]));

type ProductSeed = Omit<Product, 'category'>;

const PRODUCT_SEEDS: ProductSeed[] = [
 
  // Fresh Vegetables
  {
    id: 1,
    name: 'Fresh Tomato',
    unit: '1 kg',
    price: 39,
    categoryId: 2,
    imageUrl: '/images/products/tomato.webp',
    description: 'Farm-fresh red tomatoes, sorted and washed.',
  },
  {
    id: 2,
    name: 'Onion',
    unit: '1 kg',
    price: 32,
    regularPrice: 40,
    categoryId: 2,
    imageUrl: '/images/products/onion.webp',
    description: 'Medium-size onions for everyday cooking.',
  },
  {
    id: 3,
    name: 'Potato',
    unit: '1 kg',
    price: 28,
    categoryId: 2,
    imageUrl: '/images/products/potato.webp',
    description: 'Fresh potatoes, great for daily use.',
  },
  {
    id: 4,
    name: 'Fresh Spinach',
    unit: '250 g',
    price: 20,
    categoryId: 2,
    imageUrl: '/images/products/spinach.webp',
    description: 'Tender spinach leaves, cleaned and ready to cook.',
  },

  // Dairy
  {
    id: 5,
    name: 'Full Cream Milk',
    unit: '1 L',
    price: 68,
    categoryId: 3,
    imageUrl: '/images/products/milk.webp',
    description: 'Fresh full cream milk, delivered chilled.',
  },
  {
    id: 6,
    name: 'Paneer',
    unit: '200 g',
    price: 90,
    regularPrice: 100,
    categoryId: 3,
    imageUrl: '/images/products/paneer.webp',
    description: 'Soft, fresh paneer block.',
  },
  {
    id: 7,
    name: 'Salted Butter',
    unit: '100 g',
    price: 58,
    categoryId: 3,
    imageUrl: '/images/products/butter.webp',
    description: 'Creamy salted butter for breakfast and baking.',
  },
  {
    id: 8,
    name: 'Fresh Curd',
    unit: '400 g',
    price: 45,
    categoryId: 3,
    imageUrl: '/images/products/curd.webp',
    description: 'Thick and creamy set curd.',
  },

  // Snacks & Beverages
  {
    id: 9,
    name: 'Classic Salted Chips',
    unit: '52 g',
    price: 20,
    categoryId: 4,
    imageUrl: '/images/products/chips.webp',
    description: 'Crispy salted potato chips.',
  },
  {
    id: 10,
    name: 'Cream Biscuits Family Pack',
    unit: '300 g',
    price: 60,
    categoryId: 4,
    imageUrl: '/images/products/biscuits.webp',
    description: 'Family pack of cream biscuits.',
  },
  {
    id: 11,
    name: 'Masala Namkeen',
    unit: '200 g',
    price: 75,
    categoryId: 4,
    imageUrl: '/images/products/namkeen.webp',
    description: 'Crunchy spiced namkeen for snack time.',
  },
  {
    id: 12,
    name: 'Mixed Fruit Juice',
    unit: '1 L',
    price: 99,
    regularPrice: 120,
    categoryId: 5,
    imageUrl: '/images/products/juice.webp',
    description: 'Refreshing mixed fruit juice.',
  },
  {
    id: 13,
    name: 'Packaged Drinking Water',
    unit: '1 L',
    price: 20,
    categoryId: 5,
    imageUrl: '/images/products/water.webp',
    description: 'Packaged drinking water.',
  },

  // Bakery
  {
    id: 14,
    name: 'Whole Wheat Bread',
    unit: '400 g',
    price: 45,
    categoryId: 6,
    imageUrl: '/images/products/bread.webp',
    description: 'Soft whole wheat sandwich bread.',
  },
  {
    id: 15,
    name: 'Butter Cookies',
    unit: '150 g',
    price: 55,
    categoryId: 6,
    imageUrl: '/images/products/cookies.webp',
    description: 'Buttery cookies, perfect with tea.',
  },

  // Personal Care
  {
    id: 16,
    name: 'Hand Wash Refill',
    unit: '250 ml',
    price: 95,
    regularPrice: 110,
    categoryId: 7,
    imageUrl: '/images/products/handwash.webp',
    description: 'Gentle hand wash refill pack.',
  },
  {
    id: 17,
    name: 'Toothpaste',
    unit: '150 g',
    price: 75,
    categoryId: 7,
    imageUrl: '/images/products/toothpaste.webp',
    description: 'Daily toothpaste for fresh breath.',
  },

  // Baby Care
  {
    id: 18,
    name: 'Baby Wipes',
    unit: '72 pcs',
    price: 120,
    categoryId: 8,
    imageUrl: '/images/products/baby-wipes.webp',
    description: 'Soft, gentle baby wipes.',
  },

  // Pharma & Wellness
  {
    id: 19,
    name: 'First Aid Bandage Pack',
    unit: '1 pack',
    price: 49,
    categoryId: 9,
    imageUrl: '/images/products/bandages.webp',
    description: 'Assorted bandages for minor cuts.',
  },

  // Groceries
  {
    id: 20,
    name: 'Basmati Rice',
    unit: '5 kg',
    price: 499,
    regularPrice: 560,
    categoryId: 1,
    imageUrl: '/images/products/rice.webp',
    description: 'Long-grain basmati rice.',
  },
  {
    id: 21,
    name: 'Toor Dal',
    unit: '1 kg',
    price: 160,
    categoryId: 1,
    imageUrl: '/images/products/toor-dal.webp',
    description: 'Split pigeon peas, cleaned.',
  },
  {
    id: 22,
    name: 'Refined Sunflower Oil',
    unit: '1 L',
    price: 150,
    categoryId: 1,
    imageUrl: '/images/products/sunflower-oil.webp',
    description: 'Refined sunflower cooking oil.',
  },
];

export const LOCAL_PRODUCTS: Product[] = PRODUCT_SEEDS.map((seed) => ({
  ...seed,
  category: CATEGORY_BY_ID.get(seed.categoryId ?? -1) ?? null,
}));
