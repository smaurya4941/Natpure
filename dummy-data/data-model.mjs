// Masala data model: metafield + metaobject DEFINITIONS and DUMMY entries.
// Applied to the store by setup-data-model.mjs. Documented in docs/data-model.md.
//
// Everything here except the definitions is placeholder content — replace before launch.
// Testimonials are flagged `is_sample: true` and the theme labels them "Sample".

import { products, categoryCopy, storageNote } from './catalog.mjs';

// ---------------------------------------------------------------- rich text helpers
const text = (value) => ({ type: 'text', value });
const para = (value) => ({ type: 'paragraph', children: [text(value)] });
const list = (items, listType = 'unordered') => ({
  type: 'list',
  listType,
  children: items.map((item) => ({ type: 'list-item', children: [text(item)] })),
});
export const richText = (...children) => JSON.stringify({ type: 'root', children });

// ---------------------------------------------------------------- metaobject definitions
// Order matters: referenced types must exist first (recipe before dish).
// `ref:<type>` in validations is resolved to that definition's GID at setup time.
export const metaobjectDefinitions = [
  {
    type: 'recipe',
    name: 'Recipe',
    description: 'Recipes that use our masalas. Shown in recipe sections and on product pages.',
    displayNameKey: 'title',
    fields: [
      { key: 'title', name: 'Title', type: 'single_line_text_field', required: true },
      { key: 'image', name: 'Image', type: 'file_reference', validations: [{ name: 'file_type_options', value: '["Image"]' }] },
      { key: 'summary', name: 'Summary', type: 'multi_line_text_field' },
      { key: 'cook_time', name: 'Cook time (minutes)', type: 'number_integer', validations: [{ name: 'min', value: '1' }] },
      { key: 'serves', name: 'Serves', type: 'number_integer', validations: [{ name: 'min', value: '1' }] },
      { key: 'difficulty', name: 'Difficulty', type: 'single_line_text_field', validations: [{ name: 'choices', value: '["Easy","Medium","Hard"]' }] },
      { key: 'ingredients', name: 'Ingredients', type: 'rich_text_field' },
      { key: 'steps', name: 'Method', type: 'rich_text_field' },
      { key: 'masalas', name: 'Masalas used', type: 'list.product_reference' },
    ],
  },
  {
    type: 'dish',
    name: 'Dish',
    description: 'Dishes for "What are you cooking today?" and "Perfect for" chips.',
    displayNameKey: 'name',
    fields: [
      { key: 'name', name: 'Name', type: 'single_line_text_field', required: true },
      { key: 'image', name: 'Image', type: 'file_reference', validations: [{ name: 'file_type_options', value: '["Image"]' }] },
      { key: 'description', name: 'Description', type: 'multi_line_text_field' },
      { key: 'accent', name: 'Accent colour', type: 'color' },
      { key: 'collection', name: 'Collection', type: 'collection_reference' },
      { key: 'recipe', name: 'Featured recipe', type: 'metaobject_reference', validations: [{ name: 'metaobject_definition_id', value: 'ref:recipe' }] },
    ],
  },
  {
    type: 'testimonial',
    name: 'Testimonial',
    description: 'Customer reviews. Only publish genuine reviews; "Sample" entries are placeholders.',
    displayNameKey: 'name',
    fields: [
      { key: 'quote', name: 'Quote', type: 'multi_line_text_field', required: true },
      { key: 'name', name: 'Customer name', type: 'single_line_text_field', required: true },
      { key: 'city', name: 'City', type: 'single_line_text_field' },
      { key: 'rating', name: 'Rating (1–5)', type: 'number_integer', validations: [{ name: 'min', value: '1' }, { name: 'max', value: '5' }] },
      { key: 'product', name: 'Product', type: 'product_reference' },
      { key: 'is_sample', name: 'Sample (placeholder)', type: 'boolean' },
    ],
  },
  {
    type: 'process_step',
    name: 'Process step',
    description: 'Steps of the farm-to-kitchen process story.',
    displayNameKey: 'title',
    fields: [
      { key: 'step_number', name: 'Step number', type: 'number_integer', required: true },
      { key: 'title', name: 'Title', type: 'single_line_text_field', required: true },
      { key: 'text', name: 'Text', type: 'multi_line_text_field' },
      { key: 'image', name: 'Image', type: 'file_reference', validations: [{ name: 'file_type_options', value: '["Image"]' }] },
    ],
  },
  {
    type: 'faq',
    name: 'FAQ',
    description: 'Frequently asked questions, grouped.',
    displayNameKey: 'question',
    fields: [
      { key: 'question', name: 'Question', type: 'single_line_text_field', required: true },
      { key: 'answer', name: 'Answer', type: 'rich_text_field', required: true },
      { key: 'group', name: 'Group', type: 'single_line_text_field', validations: [{ name: 'choices', value: '["Orders & delivery","Products","Payments & returns"]' }] },
      { key: 'sort', name: 'Sort order', type: 'number_integer' },
    ],
  },
];

// ---------------------------------------------------------------- product metafield definitions
export const productMetafieldDefinitions = [
  { key: 'heat_level', name: 'Heat level', type: 'number_integer', description: '1 (mild) to 5 (fiery). Drives the chilli meter.', validations: [{ name: 'min', value: '1' }, { name: 'max', value: '5' }] },
  { key: 'tagline', name: 'Tagline', type: 'single_line_text_field', description: 'One short line shown on product cards.' },
  { key: 'origin', name: 'Origin', type: 'single_line_text_field', description: 'Region the spice comes from, e.g. "Erode, Tamil Nadu".' },
  { key: 'ingredients', name: 'Ingredients', type: 'rich_text_field', description: 'Full ingredient list.' },
  { key: 'how_to_use', name: 'How to use', type: 'rich_text_field', description: 'Usage steps.' },
  { key: 'shelf_life', name: 'Shelf life', type: 'single_line_text_field', description: 'e.g. "12 months from packing".' },
  { key: 'storage', name: 'Storage', type: 'single_line_text_field', description: 'Storage instructions.' },
  { key: 'veg', name: 'Vegetarian', type: 'boolean', description: 'Shows the green vegetarian mark.' },
  { key: 'pairs_with', name: 'Pairs well with', type: 'list.product_reference', description: 'Products for "Pairs well with" / "Complete the dish".' },
  { key: 'lab_report', name: 'Lab report', type: 'file_reference', description: 'PDF or image of the lab test report.' },
  { key: 'dishes', name: 'Perfect for (dishes)', type: 'list.metaobject_reference', description: 'Dishes this product is used in.', validations: [{ name: 'metaobject_definition_id', value: 'ref:dish' }] },
];

// ---------------------------------------------------------------- dummy metaobject entries
// Values: plain strings; `product:<handle>`, `products:<h1,h2>`, `collection:<handle>`,
// `metaobject:<type>/<handle>` are resolved to GIDs at setup time.

export const recipes = [
  {
    handle: 'dum-biryani', title: 'Hyderabadi Dum Biryani', cook_time: '90', serves: '4', difficulty: 'Hard',
    summary: 'Saffron rice layered over spiced vegetables or chicken, sealed and slow-cooked on dum.',
    ingredients: richText(list(['2 cups aged basmati rice', '500 g vegetables or chicken', '1 cup thick curd', '2 onions, thinly sliced and fried', '2 tbsp Dum Biryani Masala', '4 green cardamom, 1 cinnamon stick', 'Saffron soaked in 3 tbsp warm milk', 'Mint and coriander leaves, ghee'])),
    steps: richText(list(['Marinate the vegetables or chicken with curd, biryani masala and half the fried onions for 1 hour.', 'Parboil the rice with whole spices until 70% cooked; drain.', 'Layer the marinade, then rice, herbs, fried onions and saffron milk in a heavy pot.', 'Seal with a lid or dough and cook on the lowest heat for 30–40 minutes.', 'Rest for 10 minutes, then gently mix from the side and serve.'], 'ordered')),
    masalas: 'products:biryani-masala,green-cardamom,cinnamon-sticks,kashmiri-red-chilli-powder',
  },
  {
    handle: 'pindi-chole', title: 'Pindi Chole', cook_time: '50', serves: '4', difficulty: 'Medium',
    summary: 'Dark, tangy Punjabi chickpeas simmered with whole spices — no onion-tomato gravy needed.',
    ingredients: richText(list(['2 cups chickpeas, soaked overnight', '1 tea bag', '2 tbsp Pindi Chole Masala', '1 tsp Roasted Cumin Powder', '2 green chillies, slit', '1 inch ginger, julienned', '3 tbsp ghee'])),
    steps: richText(list(['Pressure-cook the chickpeas with the tea bag and salt until soft.', 'Heat ghee, add ginger and green chillies, then the chole masala and cumin.', 'Add the drained chickpeas and a little cooking water; mash a few.', 'Simmer for 10 minutes until the masala coats every chickpea.'], 'ordered')),
    masalas: 'products:chole-masala,cumin-powder,kashmiri-red-chilli-powder',
  },
  {
    handle: 'paneer-tikka', title: 'Paneer Tikka', cook_time: '35', serves: '3', difficulty: 'Easy',
    summary: 'Smoky, charred paneer and peppers in a thick spiced curd marinade.',
    ingredients: richText(list(['250 g paneer, cubed', '1 capsicum and 1 onion, cubed', '½ cup hung curd', '1½ tbsp Paneer Tikka Masala', '1 tsp Kashmiri Red Chilli Powder', '1 tbsp mustard oil', 'Lemon juice, salt'])),
    steps: richText(list(['Whisk curd, masala, chilli, oil, lemon and salt into a thick marinade.', 'Coat the paneer and vegetables; rest for 20 minutes.', 'Thread onto skewers and grill or pan-roast on high heat until charred.', 'Finish with chaat masala and serve with mint chutney.'], 'ordered')),
    masalas: 'products:paneer-tikka-masala,kashmiri-red-chilli-powder,chaat-masala',
  },
  {
    handle: 'dal-tadka', title: 'Dal Tadka', cook_time: '30', serves: '4', difficulty: 'Easy',
    summary: 'Everyday yellow dal finished with a sizzling ghee, cumin and chilli tempering.',
    ingredients: richText(list(['1 cup toor dal', '½ tsp Turmeric Powder', '1 tsp Cumin Seeds', '1 tsp Kashmiri Red Chilli Powder', '1 tomato, chopped', '4 garlic cloves', '2 tbsp ghee'])),
    steps: richText(list(['Pressure-cook the dal with turmeric and salt until soft; whisk smooth.', 'Heat ghee, crackle the cumin, add garlic until golden.', 'Add tomato and chilli powder; cook until soft.', 'Pour the sizzling tadka over the dal and serve hot.'], 'ordered')),
    masalas: 'products:turmeric-powder,cumin-seeds,kashmiri-red-chilli-powder',
  },
  {
    handle: 'temple-sambar', title: 'Temple-style Sambar', cook_time: '45', serves: '4', difficulty: 'Medium',
    summary: 'Tamarind-tangy lentil stew with drumsticks and a roasted spice blend.',
    ingredients: richText(list(['¾ cup toor dal', '2 cups mixed vegetables', 'Lemon-sized tamarind, soaked', '2 tbsp Temple Sambar Powder', '½ tsp Turmeric Powder', 'Mustard seeds, curry leaves, dry red chillies', '1 tbsp sesame oil'])),
    steps: richText(list(['Cook the dal with turmeric until mushy.', 'Simmer the vegetables in tamarind water until tender.', 'Add sambar powder and the dal; simmer 10 minutes.', 'Temper mustard seeds, curry leaves and red chillies in oil; pour over.'], 'ordered')),
    masalas: 'products:sambar-powder,turmeric-powder,black-pepper',
  },
  {
    handle: 'mumbai-pav-bhaji', title: 'Mumbai Pav Bhaji', cook_time: '40', serves: '4', difficulty: 'Easy',
    summary: 'Buttery mashed vegetable curry with toasted pav, straight from the street stalls.',
    ingredients: richText(list(['4 potatoes, boiled', '1 cup cauliflower and peas', '2 tomatoes, 1 capsicum, 1 onion', '2 tbsp Mumbai Pav Bhaji Masala', '1 tsp Kashmiri Red Chilli Powder', '4 tbsp butter', '8 pav buns'])),
    steps: richText(list(['Cook onion and capsicum in butter, then tomatoes until mushy.', 'Add masala and chilli; cook for 2 minutes.', 'Add all vegetables and mash well with a little water.', 'Toast pav in butter with a pinch of masala; serve with onion and lemon.'], 'ordered')),
    masalas: 'products:pav-bhaji-masala,kashmiri-red-chilli-powder,chaat-masala',
  },
];

export const dishes = [
  { handle: 'biryani', name: 'Biryani', accent: '#8C4A1E', collection: 'collection:dish-biryani', recipe: 'metaobject:recipe/dum-biryani',
    description: 'Layers of fragrant rice and slow-cooked masala, sealed and steamed on dum.' },
  { handle: 'chole', name: 'Chole', accent: '#4F2C20', collection: 'collection:dish-chole', recipe: 'metaobject:recipe/pindi-chole',
    description: 'Dark, tangy chickpeas simmered with whole spices.' },
  { handle: 'paneer-tikka', name: 'Paneer Tikka', accent: '#A0471F', collection: 'collection:dish-paneer-tikka', recipe: 'metaobject:recipe/paneer-tikka',
    description: 'Chargrilled paneer in a smoky, spiced curd marinade.' },
  { handle: 'dal', name: 'Dal', accent: '#D99B24', collection: 'collection:dish-dal', recipe: 'metaobject:recipe/dal-tadka',
    description: 'Everyday comfort, finished with a sizzling tadka.' },
  { handle: 'sambar', name: 'Sambar', accent: '#B5532A', collection: 'collection:dish-sambar', recipe: 'metaobject:recipe/temple-sambar',
    description: 'Tamarind-tangy lentil stew with a roasted spice blend.' },
  { handle: 'pav-bhaji', name: 'Pav Bhaji', accent: '#A8261F', collection: 'collection:dish-pav-bhaji', recipe: 'metaobject:recipe/mumbai-pav-bhaji',
    description: 'Buttery mashed vegetable curry from Mumbai’s street stalls.' },
  { handle: 'sabzi', name: 'Everyday Sabzi', accent: '#5E7A3A', collection: 'collection:dish-sabzi',
    description: 'Quick dry vegetables for weeknight thalis.' },
];

export const testimonials = [
  { handle: 'sample-1', quote: 'The garam masala smells like the one my grandmother used to roast at home. A pinch at the end changes the whole dish.', name: 'Ananya', city: 'Pune', rating: '5', product: 'product:garam-masala', is_sample: 'true' },
  { handle: 'sample-2', quote: 'Finally a biryani masala that is fragrant without being overpowering. The rose petals are a lovely touch.', name: 'Rahul', city: 'Hyderabad', rating: '5', product: 'product:biryani-masala', is_sample: 'true' },
  { handle: 'sample-3', quote: 'Kashmiri chilli with real colour and gentle heat — my tandoori finally looks the part.', name: 'Meera', city: 'Bengaluru', rating: '4', product: 'product:kashmiri-red-chilli-powder', is_sample: 'true' },
  { handle: 'sample-4', quote: 'The starter kit was the perfect housewarming gift. Beautiful packing and everything arrived sealed.', name: 'Karan', city: 'Delhi', rating: '5', product: 'product:starter-spice-kit', is_sample: 'true' },
  { handle: 'sample-5', quote: 'Sambar powder tastes like the temple-style sambar from home. Roasted, not raw.', name: 'Lakshmi', city: 'Chennai', rating: '5', product: 'product:sambar-powder', is_sample: 'true' },
  { handle: 'sample-6', quote: 'Turmeric with a deep golden colour. A little goes a long way.', name: 'Farhan', city: 'Lucknow', rating: '4', product: 'product:turmeric-powder', is_sample: 'true' },
];

export const processSteps = [
  { handle: 'source', step_number: '1', title: 'Sourced at origin', text: 'Whole spices bought from the regions that grow them best — turmeric from Erode, cardamom from Idukki, chilli from Kashmir.' },
  { handle: 'clean', step_number: '2', title: 'Cleaned by hand', text: 'Every batch is sieved, destoned and hand-sorted before it goes anywhere near a grinder.' },
  { handle: 'grind', step_number: '3', title: 'Slow-ground, small batches', text: 'Roasted where the recipe calls for it, then ground slowly in small batches to protect the natural oils.' },
  { handle: 'pack', step_number: '4', title: 'Sealed fresh', text: 'Packed the same week in resealable, light-proof pouches so the aroma reaches your kitchen intact.' },
];

export const faqs = [
  { handle: 'delivery-time', sort: '1', group: 'Orders & delivery', question: 'How long does delivery take?', answer: richText(para('Orders are usually dispatched within 1–2 business days. Delivery takes 3–7 business days depending on your pincode. You will receive tracking details by email and SMS.')) },
  { handle: 'cod', sort: '2', group: 'Orders & delivery', question: 'Do you offer cash on delivery?', answer: richText(para('Yes, cash on delivery is available on most pincodes. You can check availability on the product page before ordering.')) },
  { handle: 'shipping-charges', sort: '3', group: 'Orders & delivery', question: 'Are there shipping charges?', answer: richText(para('Shipping is free above the free-shipping threshold shown in your cart. Below that, a small flat fee applies at checkout.')) },
  { handle: 'vegetarian', sort: '4', group: 'Products', question: 'Are all your masalas vegetarian?', answer: richText(para('Yes. Every product carries the green vegetarian mark on the pack and on its product page.')) },
  { handle: 'storage', sort: '5', group: 'Products', question: 'How should I store my spices?', answer: richText(para('Keep packs tightly sealed in a cool, dry place away from sunlight. Always use a dry spoon. Whole spices keep longer than ground ones.')) },
  { handle: 'shelf-life', sort: '6', group: 'Products', question: 'What is the shelf life?', answer: richText(para('Shelf life is printed on every pack and listed on each product page — typically 9–18 months from packing depending on the spice.')) },
  { handle: 'payment-methods', sort: '7', group: 'Payments & returns', question: 'Which payment methods do you accept?', answer: richText(para('UPI, credit and debit cards, net banking, popular wallets and cash on delivery.')) },
  { handle: 'returns', sort: '8', group: 'Payments & returns', question: 'Can I return a product?', answer: richText(para('Food products cannot be returned once opened. If anything arrives damaged or incorrect, contact us within 48 hours with a photo and we will replace it.')) },
];

// ---------------------------------------------------------------- dummy product metafields
export const productMetafields = products.map((p) => {
  const copy = categoryCopy[p.cat];
  const ingredients =
    p.ingredients.length === 1
      ? richText(para(p.ingredients[0] + '. No added colour, salt or anti-caking agents.'))
      : richText(list(p.ingredients));
  return {
    handle: p.handle,
    fields: {
      heat_level: String(p.heat),
      tagline: p.tagline,
      origin: p.origin,
      ingredients,
      how_to_use: richText(list(copy.howToUse, 'ordered')),
      shelf_life: copy.shelfLife,
      storage: storageNote,
      veg: 'true',
      pairs_with: 'products:' + p.pairs.join(','),
      dishes: p.dishes.length ? 'metaobjects:dish/' + p.dishes.join(',') : null,
    },
  };
});
