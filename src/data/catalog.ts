import type { Category, Product } from '../types';

/*
 * Manyatamart is a grocery store (Blinkit / BigBasket style), not a ready-food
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

/** Resolve category id safely whether product uses categoryId or nested category.id */
export function getProductCategoryId(product: Product): number | null {
  return product.categoryId ?? product.category?.id ?? null;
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
    brand: 'Manyatamart Farm Fresh',
    unit: '1 kg',
    price: 39,
    regularPrice: 48,
    categoryId: 2,
    imageUrl: '/images/products/tomato.webp',
    rating: 4.6,
    reviewCount: 124,
    inStock: true,
    description:
      'Handpicked, farm-fresh red tomatoes sorted and hygienically packed for everyday Indian cooking — ideal for curries, gravies, salads, and chutneys.',
    highlights: [
      'Locally sourced farm-fresh produce',
      'Rich in Vitamin C and antioxidants',
      'Sorted and quality-checked before dispatch',
    ],
    specifications: {
      'Net Weight': '1 kg',
      'Shelf Life': '4–5 days refrigerated',
      'Storage': 'Store in a cool, dry place or refrigerate',
      'Origin': 'India',
    },
  },
  {
    id: 2,
    name: 'Onion',
    brand: 'Manyatamart Farm Fresh',
    unit: '1 kg',
    price: 32,
    regularPrice: 40,
    categoryId: 2,
    imageUrl: '/images/products/onion.webp',
    rating: 4.5,
    reviewCount: 98,
    inStock: true,
    description:
      'Firm, medium-size red onions with strong natural aroma and crisp texture — an essential staple for everyday tadka, salads, and gravies.',
    highlights: [
      'Dry, well-cured bulbs for longer storage',
      'Balanced pungent flavor for daily recipes',
      'Cleanly sorted with minimal outer waste',
    ],
    specifications: {
      'Net Weight': '1 kg',
      'Shelf Life': '15–20 days',
      'Storage': 'Keep in a ventilated basket at room temperature',
      'Origin': 'India',
    },
  },
  {
    id: 3,
    name: 'Potato',
    brand: 'Manyatamart Farm Fresh',
    unit: '1 kg',
    price: 28,
    regularPrice: 35,
    categoryId: 2,
    imageUrl: '/images/products/potato.webp',
    rating: 4.7,
    reviewCount: 142,
    inStock: true,
    description:
      'Fresh, clean everyday potatoes suitable for curries, parathas, fries, and roasted dishes with smooth skin and consistent size.',
    highlights: [
      'Versatile staple for all Indian dishes',
      'Good source of energy and potassium',
      'Low moisture skin for crisp frying',
    ],
    specifications: {
      'Net Weight': '1 kg',
      'Shelf Life': '12–15 days',
      'Storage': 'Store away from direct sunlight in a cool place',
      'Origin': 'India',
    },
  },
  {
    id: 4,
    name: 'Fresh Spinach',
    brand: 'Manyatamart Farm Fresh',
    unit: '250 g',
    price: 20,
    regularPrice: 25,
    categoryId: 2,
    imageUrl: '/images/products/spinach.webp',
    rating: 4.6,
    reviewCount: 67,
    inStock: true,
    description:
      'Tender, vibrant green spinach (palak) leaves freshly harvested and cleaned — perfect for palak paneer, dal palak, soups, and smoothies.',
    highlights: [
      'Harvested fresh daily for maximum crispness',
      'Naturally rich in iron, folate, and fiber',
      'Cleaned and packed to retain freshness',
    ],
    specifications: {
      'Net Weight': '250 g',
      'Shelf Life': '2–3 days refrigerated',
      'Storage': 'Refrigerate inside a breathable bag',
      'Origin': 'India',
    },
  },

  // Dairy
  {
    id: 5,
    name: 'Full Cream Milk',
    brand: 'Manyatamart Dairy',
    unit: '1 L',
    price: 68,
    categoryId: 3,
    imageUrl: '/images/products/milk.webp',
    rating: 4.8,
    reviewCount: 210,
    inStock: true,
    description:
      'Rich, creamy pasteurized full cream milk delivered chilled — great for tea, coffee, homemade curd, desserts, and everyday family nutrition.',
    highlights: [
      '6% milk fat for rich, creamy taste',
      'Pasteurized and hygienically sealed',
      'Good source of calcium and protein',
    ],
    specifications: {
      'Net Volume': '1 L',
      'Shelf Life': '2 days under refrigeration',
      'Storage': 'Keep refrigerated at 4°C or below',
      'Pack Type': 'Sealed poly pack',
    },
  },
  {
    id: 6,
    name: 'Paneer',
    brand: 'Manyatamart Dairy',
    unit: '200 g',
    price: 90,
    regularPrice: 100,
    categoryId: 3,
    imageUrl: '/images/products/paneer.webp',
    rating: 4.7,
    reviewCount: 156,
    inStock: true,
    description:
      'Soft, fresh malai paneer block made from pure milk — holds its shape well in gravies, tikkas, bhurji, and wraps.',
    highlights: [
      'High protein vegetarian favorite',
      'No added starch or preservatives',
      'Soft, spongy texture that absorbs spices',
    ],
    specifications: {
      'Net Weight': '200 g',
      'Shelf Life': '5–7 days refrigerated',
      'Storage': 'Store refrigerated; consume within 2 days once opened',
      'Pack Type': 'Vacuum-sealed pouch',
    },
  },
  {
    id: 7,
    name: 'Salted Butter',
    brand: 'Manyatamart Dairy',
    unit: '100 g',
    price: 58,
    categoryId: 3,
    imageUrl: '/images/products/butter.webp',
    rating: 4.8,
    reviewCount: 184,
    inStock: true,
    description:
      'Smooth, creamy salted table butter crafted from fresh cream — ideal for spreading on toast, parathas, pav bhaji, and baking.',
    highlights: [
      'Classic rich and savory dairy taste',
      'Easy to spread straight after softening',
      'Ideal for cooking, topping, and baking',
    ],
    specifications: {
      'Net Weight': '100 g',
      'Shelf Life': '6 months refrigerated',
      'Storage': 'Keep refrigerated at 4°C',
      'Pack Type': 'Foil-wrapped carton',
    },
  },
  {
    id: 8,
    name: 'Fresh Curd',
    brand: 'Manyatamart Dairy',
    unit: '400 g',
    price: 45,
    categoryId: 3,
    imageUrl: '/images/products/curd.webp',
    rating: 4.6,
    reviewCount: 112,
    inStock: true,
    description:
      'Thick and naturally sweet set curd (dahi) cultured from fresh milk — perfect for raita, lassi, kadhi, or enjoying plain with meals.',
    highlights: [
      'Thick, creamy consistency with zero lumps',
      'Contains natural gut-friendly probiotics',
      'No artificial thickeners added',
    ],
    specifications: {
      'Net Weight': '400 g',
      'Shelf Life': '5–7 days refrigerated',
      'Storage': 'Keep chilled at 4°C',
      'Pack Type': 'Sealed food-grade tub',
    },
  },

  // Snacks & Beverages
  {
    id: 9,
    name: 'Classic Salted Chips',
    brand: 'Manyatamart Crunch',
    unit: '52 g',
    price: 20,
    categoryId: 4,
    imageUrl: '/images/products/chips.webp',
    rating: 4.5,
    reviewCount: 89,
    inStock: true,
    description:
      'Thinly sliced golden potato chips lightly dusted with classic salt for an irresistible crunch during tea time, travel, or movie nights.',
    highlights: [
      'Made from quality farm potatoes',
      'Nitrogen-flushed pack for lasting crispness',
      'Zero trans fat',
    ],
    specifications: {
      'Net Weight': '52 g',
      'Shelf Life': '4 months',
      'Storage': 'Store in a cool, dry place',
      'Diet Type': 'Vegetarian',
    },
  },
  {
    id: 10,
    name: 'Cream Biscuits Family Pack',
    brand: 'Manyatamart Bakery',
    unit: '300 g',
    price: 60,
    regularPrice: 70,
    categoryId: 4,
    imageUrl: '/images/products/biscuits.webp',
    rating: 4.4,
    reviewCount: 73,
    inStock: true,
    description:
      'Value family pack of crisp sandwich biscuits filled with smooth, rich cream — a favorite evening snack for kids and adults alike.',
    highlights: [
      'Generous family pack size',
      'Crisp outer biscuit with creamy center',
      'Pairs well with milk, tea, or coffee',
    ],
    specifications: {
      'Net Weight': '300 g',
      'Shelf Life': '6 months',
      'Storage': 'Keep in an airtight container after opening',
      'Diet Type': 'Vegetarian',
    },
  },
  {
    id: 11,
    name: 'Masala Namkeen',
    brand: 'Manyatamart Crunch',
    unit: '200 g',
    price: 75,
    regularPrice: 85,
    categoryId: 4,
    imageUrl: '/images/products/namkeen.webp',
    rating: 4.6,
    reviewCount: 95,
    inStock: true,
    description:
      'Crunchy spiced Indian mixture blended with roasted peanuts, sev, and aromatic spices for a bold, savory tea-time snack.',
    highlights: [
      'Authentic tangy & spicy masala seasoning',
      'Crunchy blend with roasted nuts & lentils',
      'Reseal-friendly fresh packaging',
    ],
    specifications: {
      'Net Weight': '200 g',
      'Shelf Life': '5 months',
      'Storage': 'Store away from moisture',
      'Diet Type': 'Vegetarian',
    },
  },
  {
    id: 12,
    name: 'Mixed Fruit Juice',
    brand: 'Manyatamart Sip',
    unit: '1 L',
    price: 99,
    regularPrice: 120,
    categoryId: 5,
    imageUrl: '/images/products/juice.webp',
    rating: 4.5,
    reviewCount: 108,
    inStock: true,
    description:
      'Refreshing blend of juicy mango, apple, guava, and orange notes packed in a convenient Tetra Pak — best served chilled.',
    highlights: [
      'Refreshing multi-fruit flavor blend',
      'No added artificial colors',
      'Ready-to-pour family carton',
    ],
    specifications: {
      'Net Volume': '1 L',
      'Shelf Life': '6 months unopened',
      'Storage': 'Refrigerate after opening; consume within 3 days',
      'Pack Type': 'Aseptic carton',
    },
  },
  {
    id: 13,
    name: 'Packaged Drinking Water',
    brand: 'Manyatamart Pure',
    unit: '1 L',
    price: 20,
    categoryId: 5,
    imageUrl: '/images/products/water.webp',
    rating: 4.8,
    reviewCount: 165,
    inStock: true,
    description:
      'Crisp, multi-stage purified packaged drinking water with balanced minerals, sealed safely for home, office, and travel hydration.',
    highlights: [
      'Multi-stage RO, UV & ozonized purification',
      'Tamper-evident hygienic cap',
      'Added essential minerals for fresh taste',
    ],
    specifications: {
      'Net Volume': '1 L',
      'Shelf Life': '9 months',
      'Storage': 'Keep away from direct sunlight',
      'Pack Type': 'Recyclable PET bottle',
    },
  },

  // Bakery
  {
    id: 14,
    name: 'Whole Wheat Bread',
    brand: 'Manyatamart Bakery',
    unit: '400 g',
    price: 45,
    categoryId: 6,
    imageUrl: '/images/products/bread.webp',
    rating: 4.5,
    reviewCount: 84,
    inStock: true,
    description:
      'Soft, freshly baked whole wheat sandwich bread packed with dietary fiber — ideal for healthy breakfasts, toast, and sandwiches.',
    highlights: [
      'Baked with wholesome whole wheat flour',
      'Soft, even slices for sandwiches and toast',
      'No artificial colors',
    ],
    specifications: {
      'Net Weight': '400 g',
      'Shelf Life': '3–4 days',
      'Storage': 'Store in a cool, dry place; reseal tightly',
      'Diet Type': 'Vegetarian',
    },
  },
  {
    id: 15,
    name: 'Butter Cookies',
    brand: 'Manyatamart Bakery',
    unit: '150 g',
    price: 55,
    regularPrice: 65,
    categoryId: 6,
    imageUrl: '/images/products/cookies.webp',
    rating: 4.7,
    reviewCount: 91,
    inStock: true,
    description:
      'Melt-in-the-mouth golden butter cookies baked to crisp perfection with real dairy butter — the ideal companion for hot tea or coffee.',
    highlights: [
      'Rich buttery aroma and flaky crunch',
      'Freshly baked in small batches',
      'Ideal for snacking and gifting',
    ],
    specifications: {
      'Net Weight': '150 g',
      'Shelf Life': '6 months',
      'Storage': 'Store in an airtight container',
      'Diet Type': 'Vegetarian',
    },
  },

  // Personal Care
  {
    id: 16,
    name: 'Hand Wash Refill',
    brand: 'Manyatamart Care',
    unit: '250 ml',
    price: 95,
    regularPrice: 110,
    categoryId: 7,
    imageUrl: '/images/products/handwash.webp',
    rating: 4.6,
    reviewCount: 62,
    inStock: true,
    description:
      'Gentle yet effective liquid hand wash refill enriched with moisturizers to keep hands clean, soft, and lightly fragranced after every wash.',
    highlights: [
      'Effective germ protection formula',
      'Mild and moisturizing on everyday skin',
      'Eco-friendly refill pouch reduces plastic waste',
    ],
    specifications: {
      'Net Volume': '250 ml',
      'Shelf Life': '24 months',
      'Skin Type': 'All skin types',
      'Pack Type': 'Easy-pour refill pouch',
    },
  },
  {
    id: 17,
    name: 'Toothpaste',
    brand: 'Manyatamart Care',
    unit: '150 g',
    price: 75,
    categoryId: 7,
    imageUrl: '/images/products/toothpaste.webp',
    rating: 4.5,
    reviewCount: 77,
    inStock: true,
    description:
      'Refreshing daily fluoride toothpaste that helps fight cavities, strengthen enamel, and deliver long-lasting minty fresh breath.',
    highlights: [
      'Complete daily oral care & cavity protection',
      'Cooling mint flavor for fresh breath',
      'Suitable for everyday family use',
    ],
    specifications: {
      'Net Weight': '150 g',
      'Shelf Life': '24 months',
      'Flavor': 'Fresh Mint',
      'Pack Type': 'Laminated squeeze tube',
    },
  },

  // Baby Care
  {
    id: 18,
    name: 'Baby Wipes',
    brand: 'Manyatamart Gentle',
    unit: '72 pcs',
    price: 120,
    regularPrice: 145,
    categoryId: 8,
    imageUrl: '/images/products/baby-wipes.webp',
    rating: 4.8,
    reviewCount: 118,
    inStock: true,
    description:
      'Ultra-soft, alcohol-free baby wipes infused with aloe vera and chamomile to gently cleanse delicate skin without irritation.',
    highlights: [
      'Alcohol-free, paraben-free & pH balanced',
      'Enriched with soothing aloe vera extract',
      'Resealable moisture-lock flip lid',
    ],
    specifications: {
      'Count': '72 wipes',
      'Shelf Life': '24 months',
      'Fragrance': 'Mild & gentle',
      'Material': 'Soft spunlace non-woven fabric',
    },
  },

  // Pharma & Wellness
  {
    id: 19,
    name: 'First Aid Bandage Pack',
    brand: 'Manyatamart Wellness',
    unit: '1 pack (20 pcs)',
    price: 49,
    categoryId: 9,
    imageUrl: '/images/products/bandages.webp',
    rating: 4.7,
    reviewCount: 54,
    inStock: true,
    description:
      'Assorted sterile adhesive bandages designed to protect minor cuts, scrapes, and blisters with breathable, skin-friendly cushioning.',
    highlights: [
      'Individually wrapped sterile strips',
      'Breathable fabric with strong adhesive hold',
      'Non-stick center pad for painless removal',
    ],
    specifications: {
      'Count': '20 assorted strips',
      'Shelf Life': '36 months',
      'Usage': 'Minor cuts, scrapes & blisters',
      'Pack Type': 'Protective hygienic box',
    },
  },

  // Groceries
  {
    id: 20,
    name: 'Basmati Rice',
    brand: 'Manyatamart Select',
    unit: '5 kg',
    price: 499,
    regularPrice: 560,
    categoryId: 1,
    imageUrl: '/images/products/rice.webp',
    rating: 4.8,
    reviewCount: 245,
    inStock: true,
    description:
      'Aged extra-long grain aromatic basmati rice that cooks up fluffy, non-sticky, and fragrant — ideal for biryani, pulao, and daily meals.',
    highlights: [
      'Naturally aged for superior aroma & length',
      'Non-sticky, slender, fluffy grains on cooking',
      'Sortex-cleaned for consistent purity',
    ],
    specifications: {
      'Net Weight': '5 kg',
      'Shelf Life': '18 months',
      'Storage': 'Store in an airtight container away from moisture',
      'Origin': 'India',
    },
  },
  {
    id: 21,
    name: 'Toor Dal',
    brand: 'Manyatamart Select',
    unit: '1 kg',
    price: 160,
    regularPrice: 185,
    categoryId: 1,
    imageUrl: '/images/products/toor-dal.webp',
    rating: 4.6,
    reviewCount: 134,
    inStock: true,
    description:
      'Unpolished, cleanly sorted split pigeon peas (arhar/toor dal) rich in plant protein — cooks evenly into hearty dal fry and sambar.',
    highlights: [
      'High-protein everyday kitchen staple',
      'Unpolished to retain natural nutrients',
      'Quick and uniform cooking quality',
    ],
    specifications: {
      'Net Weight': '1 kg',
      'Shelf Life': '12 months',
      'Storage': 'Store in a cool, dry, airtight container',
      'Origin': 'India',
    },
  },
  {
    id: 22,
    name: 'Refined Sunflower Oil',
    brand: 'Manyatamart Select',
    unit: '1 L',
    price: 150,
    regularPrice: 170,
    categoryId: 1,
    imageUrl: '/images/products/sunflower-oil.webp',
    rating: 4.7,
    reviewCount: 162,
    inStock: true,
    description:
      'Light, clear refined sunflower cooking oil enriched with vitamins — ideal for sautéing, deep frying, and everyday healthy cooking.',
    highlights: [
      'Light texture that does not overwhelm flavors',
      'Fortified with Vitamins A & D',
      'High smoke point for versatile Indian cooking',
    ],
    specifications: {
      'Net Volume': '1 L',
      'Shelf Life': '9 months',
      'Storage': 'Store away from direct sunlight and heat',
      'Pack Type': 'Sealed food-grade pouch',
    },
  },
];

export const LOCAL_PRODUCTS: Product[] = PRODUCT_SEEDS.map((seed) => ({
  ...seed,
  category: CATEGORY_BY_ID.get(seed.categoryId ?? -1) ?? null,
}));
