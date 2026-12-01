// Single source of truth for the DUMMY catalog.
// Used by generate-products-csv.mjs (Shopify product import) and
// setup-data-model.mjs (product metafields). Replace with real data before launch.
//
// sizes: [label, grams, price, compareAt|null]

const S = (g, price, compare = null) => [`${g}g`, g, price, compare];

export const VENDOR = 'Demo Masala Co.';

export const products = [
  // ---- Ground spices
  { handle: 'turmeric-powder', title: 'Turmeric Powder', type: 'Ground Spices', cat: 'ground', heat: 1, origin: 'Erode, Tamil Nadu',
    tagline: 'Golden, earthy and bright', dishes: ['dal', 'sabzi'], badges: ['bestseller'],
    ingredients: ['Turmeric (100%)'], pairs: ['kashmiri-red-chilli-powder', 'coriander-powder', 'cumin-seeds'],
    sizes: [S(100, 65), S(200, 120), S(500, 280, 320)] },
  { handle: 'kashmiri-red-chilli-powder', title: 'Kashmiri Red Chilli Powder', type: 'Ground Spices', cat: 'ground', heat: 2, origin: 'Kashmir',
    tagline: 'Deep colour, gentle heat', dishes: ['paneer-tikka', 'chole', 'biryani'], badges: ['bestseller'],
    ingredients: ['Kashmiri red chilli (100%)'], pairs: ['turmeric-powder', 'garam-masala', 'paneer-tikka-masala'],
    sizes: [S(100, 95), S(200, 180), S(500, 420, 480)] },
  { handle: 'coriander-powder', title: 'Coriander Powder', type: 'Ground Spices', cat: 'ground', heat: 1, origin: 'Rajasthan',
    tagline: 'Citrusy, warm and fresh-ground', dishes: ['sabzi', 'dal'], badges: [],
    ingredients: ['Coriander seed (100%)'], pairs: ['cumin-powder', 'turmeric-powder', 'garam-masala'],
    sizes: [S(100, 55), S(200, 100), S(500, 230)] },
  { handle: 'cumin-powder', title: 'Roasted Cumin Powder', type: 'Ground Spices', cat: 'ground', heat: 1, origin: 'Gujarat',
    tagline: 'Smoky, nutty, slow-roasted', dishes: ['dal', 'chole'], badges: ['new'],
    ingredients: ['Roasted cumin seed (100%)'], pairs: ['coriander-powder', 'chaat-masala', 'chole-masala'],
    sizes: [S(100, 85), S(200, 160)] },

  // ---- Whole spices
  { handle: 'cumin-seeds', title: 'Cumin Seeds (Jeera)', type: 'Whole Spices', cat: 'whole', heat: 1, origin: 'Unjha, Gujarat',
    tagline: 'The tadka essential', dishes: ['dal', 'biryani'], badges: [],
    ingredients: ['Cumin seed (100%)'], pairs: ['turmeric-powder', 'black-pepper', 'green-cardamom'],
    sizes: [S(100, 75), S(200, 140), S(500, 330)] },
  { handle: 'green-cardamom', title: 'Green Cardamom', type: 'Whole Spices', cat: 'whole', heat: 1, origin: 'Idukki, Kerala',
    tagline: 'Bold pods, floral aroma', dishes: ['biryani'], badges: ['bestseller'],
    ingredients: ['Green cardamom pods (100%)'], pairs: ['cinnamon-sticks', 'biryani-masala', 'black-pepper'],
    sizes: [S(50, 220), S(100, 420, 460)] },
  { handle: 'black-pepper', title: 'Tellicherry Black Pepper', type: 'Whole Spices', cat: 'whole', heat: 3, origin: 'Malabar, Kerala',
    tagline: 'Big, bold and piney', dishes: ['sambar'], badges: [],
    ingredients: ['Black peppercorns (100%)'], pairs: ['cumin-seeds', 'sambar-powder', 'green-cardamom'],
    sizes: [S(100, 160), S(200, 300)] },
  { handle: 'cinnamon-sticks', title: 'Cinnamon Sticks', type: 'Whole Spices', cat: 'whole', heat: 1, origin: 'Kerala',
    tagline: 'Sweet, woody warmth', dishes: ['biryani'], badges: [],
    ingredients: ['Cinnamon bark (100%)'], pairs: ['green-cardamom', 'biryani-masala', 'garam-masala'],
    sizes: [S(50, 110), S(100, 200)] },

  // ---- Blended masalas
  { handle: 'garam-masala', title: 'Royal Garam Masala', type: 'Blended Masalas', cat: 'blend', heat: 3, origin: 'House blend',
    tagline: 'Fourteen spices, one finishing touch', dishes: ['chole', 'paneer-tikka', 'sabzi'], badges: ['bestseller'],
    ingredients: ['Coriander', 'Cumin', 'Black pepper', 'Cinnamon', 'Green cardamom', 'Black cardamom', 'Clove', 'Bay leaf', 'Nutmeg', 'Mace', 'Dry ginger', 'Fennel', 'Star anise', 'Caraway'],
    pairs: ['kashmiri-red-chilli-powder', 'turmeric-powder', 'kitchen-king-masala'],
    sizes: [S(100, 120), S(200, 220, 250)] },
  { handle: 'biryani-masala', title: 'Dum Biryani Masala', type: 'Blended Masalas', cat: 'blend', heat: 3, origin: 'House blend',
    tagline: 'Layered, fragrant, celebratory', dishes: ['biryani'], badges: ['bestseller'],
    ingredients: ['Coriander', 'Red chilli', 'Cumin', 'Black pepper', 'Green cardamom', 'Cinnamon', 'Clove', 'Mace', 'Bay leaf', 'Star anise', 'Rose petals'],
    pairs: ['green-cardamom', 'cinnamon-sticks', 'kashmiri-red-chilli-powder'],
    sizes: [S(100, 130), S(200, 240)] },
  { handle: 'chole-masala', title: 'Pindi Chole Masala', type: 'Blended Masalas', cat: 'blend', heat: 3, origin: 'House blend',
    tagline: 'Dark, tangy, Punjabi-style', dishes: ['chole'], badges: [],
    ingredients: ['Coriander', 'Dried pomegranate seed', 'Red chilli', 'Cumin', 'Black pepper', 'Dry mango', 'Black salt', 'Clove', 'Cinnamon', 'Black cardamom'],
    pairs: ['cumin-powder', 'kashmiri-red-chilli-powder', 'chaat-masala'],
    sizes: [S(100, 110), S(200, 200)] },
  { handle: 'kitchen-king-masala', title: 'Kitchen King Masala', type: 'Blended Masalas', cat: 'blend', heat: 2, origin: 'House blend',
    tagline: 'The everyday all-rounder', dishes: ['sabzi', 'paneer-tikka'], badges: [],
    ingredients: ['Coriander', 'Cumin', 'Red chilli', 'Turmeric', 'Fenugreek leaf', 'Black pepper', 'Dry ginger', 'Clove', 'Cinnamon'],
    pairs: ['garam-masala', 'turmeric-powder', 'coriander-powder'],
    sizes: [S(100, 105), S(200, 195)] },
  { handle: 'paneer-tikka-masala', title: 'Paneer Tikka Masala', type: 'Blended Masalas', cat: 'blend', heat: 3, origin: 'House blend',
    tagline: 'Smoky tandoor flavour at home', dishes: ['paneer-tikka'], badges: ['new'],
    ingredients: ['Kashmiri red chilli', 'Coriander', 'Cumin', 'Dry fenugreek leaf', 'Dry mango', 'Black salt', 'Ginger', 'Garlic', 'Garam masala'],
    pairs: ['kashmiri-red-chilli-powder', 'butter-chicken-paste', 'garam-masala'],
    sizes: [S(100, 125)] },
  { handle: 'sambar-powder', title: 'Temple Sambar Powder', type: 'Blended Masalas', cat: 'blend', heat: 3, origin: 'Tamil Nadu',
    tagline: 'Roasted lentils, curry leaf, chilli', dishes: ['sambar'], badges: [],
    ingredients: ['Coriander', 'Red chilli', 'Toor dal', 'Chana dal', 'Fenugreek', 'Cumin', 'Black pepper', 'Curry leaves', 'Asafoetida', 'Turmeric'],
    pairs: ['black-pepper', 'turmeric-powder', 'cumin-seeds'],
    sizes: [S(100, 95), S(200, 175)] },
  { handle: 'pav-bhaji-masala', title: 'Mumbai Pav Bhaji Masala', type: 'Blended Masalas', cat: 'blend', heat: 3, origin: 'Mumbai',
    tagline: 'Street-side buttery tang', dishes: ['pav-bhaji'], badges: [],
    ingredients: ['Kashmiri red chilli', 'Coriander', 'Cumin', 'Fennel', 'Dry mango', 'Black pepper', 'Cinnamon', 'Clove', 'Black salt'],
    pairs: ['kashmiri-red-chilli-powder', 'chaat-masala', 'kitchen-king-masala'],
    sizes: [S(100, 99)] },
  { handle: 'chaat-masala', title: 'Tangy Chaat Masala', type: 'Blended Masalas', cat: 'blend', heat: 2, origin: 'House blend',
    tagline: 'Black salt, amchur, zing', dishes: ['pav-bhaji'], badges: [],
    ingredients: ['Dry mango', 'Black salt', 'Cumin', 'Coriander', 'Black pepper', 'Dry mint', 'Asafoetida', 'Ginger'],
    pairs: ['cumin-powder', 'pav-bhaji-masala', 'chole-masala'],
    sizes: [S(100, 85)] },
  { handle: 'kolhapuri-masala', title: 'Kolhapuri Masala', type: 'Blended Masalas', cat: 'blend', heat: 5, origin: 'Kolhapur, Maharashtra',
    tagline: 'Fiery, for the brave', dishes: ['sabzi'], badges: ['new'],
    ingredients: ['Sankeshwari red chilli', 'Dry coconut', 'Sesame', 'Coriander', 'Cumin', 'Black pepper', 'Clove', 'Cinnamon', 'Stone flower'],
    pairs: ['turmeric-powder', 'kitchen-king-masala', 'coriander-powder'],
    sizes: [S(100, 115)] },

  // ---- Ready to cook
  { handle: 'butter-chicken-paste', title: 'Butter Chicken Gravy Mix', type: 'Ready to Cook', cat: 'ready', heat: 2, origin: 'House recipe',
    tagline: 'Restaurant gravy in 20 minutes', dishes: ['paneer-tikka'], badges: [],
    ingredients: ['Tomato powder', 'Cashew', 'Kashmiri red chilli', 'Dry fenugreek leaf', 'Garam masala', 'Salt', 'Sugar', 'Ginger', 'Garlic'],
    pairs: ['paneer-tikka-masala', 'garam-masala', 'kashmiri-red-chilli-powder'],
    sizes: [S(80, 89)] },
  { handle: 'rajma-masala-mix', title: 'Rajma Masala Mix', type: 'Ready to Cook', cat: 'ready', heat: 2, origin: 'House recipe',
    tagline: 'Sunday rajma-chawal, sorted', dishes: ['dal'], badges: [],
    ingredients: ['Coriander', 'Red chilli', 'Cumin', 'Tomato powder', 'Onion', 'Garlic', 'Ginger', 'Salt', 'Garam masala'],
    pairs: ['cumin-seeds', 'garam-masala', 'turmeric-powder'],
    sizes: [S(80, 79)] },

  // ---- Combos & gifts (single variant)
  { handle: 'starter-spice-kit', title: 'Starter Spice Kit — Set of 4', type: 'Combos & Gifts', cat: 'combo', heat: 2, origin: 'Assorted',
    tagline: 'Turmeric, chilli, coriander, garam masala', dishes: [], badges: ['bestseller'],
    ingredients: ['Turmeric Powder 100 g', 'Kashmiri Red Chilli Powder 100 g', 'Coriander Powder 100 g', 'Royal Garam Masala 100 g'],
    pairs: ['cumin-seeds', 'biryani-lovers-box', 'kitchen-king-masala'],
    sizes: [['Default Title', 400, 349, 400]] },
  { handle: 'biryani-lovers-box', title: "Biryani Lover's Box", type: 'Combos & Gifts', cat: 'combo', heat: 3, origin: 'Assorted',
    tagline: 'Everything for the perfect dum', dishes: ['biryani'], badges: [],
    ingredients: ['Dum Biryani Masala 100 g', 'Green Cardamom 50 g', 'Cinnamon Sticks 50 g', 'Kashmiri Red Chilli Powder 100 g', 'Rose petals 20 g'],
    pairs: ['garam-masala', 'starter-spice-kit', 'cumin-seeds'],
    sizes: [['Default Title', 450, 549, 650]] },
  { handle: 'festive-gift-box', title: 'Festive Heritage Gift Box', type: 'Combos & Gifts', cat: 'combo', heat: 2, origin: 'Assorted',
    tagline: 'Eight signature spices in a keepsake box', dishes: [], badges: ['new'],
    ingredients: ['Royal Garam Masala', 'Dum Biryani Masala', 'Pindi Chole Masala', 'Kashmiri Red Chilli Powder', 'Turmeric Powder', 'Green Cardamom', 'Tellicherry Black Pepper', 'Cinnamon Sticks'],
    pairs: ['starter-spice-kit', 'biryani-lovers-box', 'green-cardamom'],
    sizes: [['Default Title', 800, 1299, 1499]] },
];

// Category-level copy for the dummy metafields (real copy replaces this per product).
export const categoryCopy = {
  ground: {
    shelfLife: '12 months from packing',
    howToUse: [
      'Bloom ½–1 tsp in hot oil or ghee for 20–30 seconds at the start of cooking.',
      'Add to dals, sabzis, curries and marinades.',
      'Use a dry spoon and close the pack tightly after use.',
    ],
  },
  whole: {
    shelfLife: '18 months from packing',
    howToUse: [
      'Temper in hot oil until fragrant (30–60 seconds) before adding onions.',
      'Or dry-roast on low heat and grind fresh for the fullest aroma.',
      'Lightly crush pods and sticks to release more flavour.',
    ],
  },
  blend: {
    shelfLife: '9 months from packing',
    howToUse: [
      'Cook your onion–tomato base until the oil separates.',
      'Add 1–2 tsp per 500 g of the main ingredient and sauté for a minute.',
      'Finish with a pinch at the end of cooking for extra aroma.',
    ],
  },
  ready: {
    shelfLife: '9 months from packing',
    howToUse: [
      'Whisk the pack into 300 ml water until smooth.',
      'Simmer for 5 minutes, stirring.',
      'Add your main ingredient and cook through. Finish with butter or cream.',
    ],
  },
  combo: {
    shelfLife: 'See individual packs (9–18 months)',
    howToUse: [
      'Each spice is packed separately — open one at a time.',
      'Store unopened packs in a cool, dry place.',
      'Follow the usage notes on each pack.',
    ],
  },
};

export const storageNote = 'Store in an airtight container away from sunlight, heat and moisture.';
