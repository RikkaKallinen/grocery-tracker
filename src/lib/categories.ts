/** Categories in rough store-walk order; lists and the shop screen group by this order. */
export const CATEGORIES = [
  { id: 'produce', label: 'Produce' },
  { id: 'bakery', label: 'Bakery' },
  { id: 'meat', label: 'Meat & Seafood' },
  { id: 'dairy', label: 'Dairy & Eggs' },
  { id: 'deli', label: 'Deli & Prepared' },
  { id: 'frozen', label: 'Frozen' },
  { id: 'canned', label: 'Canned & Jarred' },
  { id: 'pantry', label: 'Pantry' },
  { id: 'snacks', label: 'Snacks & Sweets' },
  { id: 'drinks', label: 'Drinks' },
  { id: 'household', label: 'Household' },
  { id: 'personal', label: 'Personal Care' },
  { id: 'other', label: 'Other' },
] as const

export type Category = (typeof CATEGORIES)[number]['id']

const LABELS = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label])) as Record<Category, string>

export const DEFAULT_CATEGORY_ORDER: Category[] = CATEGORIES.map((c) => c.id)

export function categoryLabel(category: Category): string {
  return LABELS[category]
}

export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && value in LABELS
}

/**
 * Keywords per category, written singular. Multi-word phrases beat single
 * words, so "orange chicken" (frozen) beats "orange" (produce) and "chicken" (meat).
 */
const KEYWORDS: Record<Exclude<Category, 'other'>, string[]> = {
  produce: [
    'apple', 'avocado', 'banana', 'berry', 'blueberry', 'strawberry', 'raspberry', 'blackberry', 'grape', 'orange',
    'mandarin', 'clementine', 'lemon', 'lime', 'mango', 'pear', 'peach', 'plum', 'cherry', 'melon', 'watermelon',
    'pineapple', 'kiwi', 'tomato', 'potato', 'sweet potato', 'onion', 'garlic', 'shallot', 'ginger', 'carrot',
    'celery', 'cucumber', 'pepper', 'bell pepper', 'jalapeno', 'lettuce', 'spinach', 'kale', 'arugula', 'salad',
    'broccoli', 'cauliflower', 'zucchini', 'squash', 'mushroom', 'corn', 'bean sprout', 'green bean', 'herb',
    'cilantro', 'parsley', 'basil', 'mint', 'cabbage', 'asparagus', 'beet', 'radish', 'leek', 'scallion', 'fruit',
    'veggie', 'vegetable', 'brussels sprout', 'flower', 'sunflower', 'tulip', 'bouquet',
  ],
  bakery: [
    'bread', 'baguette', 'sourdough', 'bagel', 'croissant', 'muffin', 'bun', 'roll', 'tortilla', 'pita', 'naan',
    'english muffin', 'brioche', 'loaf', 'donut', 'scone', 'cake', 'pie', 'flatbread', 'lavash',
  ],
  meat: [
    'chicken', 'beef', 'steak', 'ground beef', 'ground turkey', 'turkey', 'pork', 'bacon', 'sausage', 'ham', 'lamb',
    'salmon', 'tuna steak', 'shrimp', 'fish', 'cod', 'tilapia', 'scallop', 'crab', 'meatball', 'chorizo', 'brisket',
    'chicken breast', 'chicken thigh',
  ],
  dairy: [
    'milk', 'oat milk', 'almond milk', 'egg', 'cheese', 'cheddar', 'mozzarella', 'parmesan', 'feta', 'brie', 'goat cheese',
    'butter', 'yogurt', 'greek yogurt', 'cream', 'sour cream', 'cream cheese', 'half and half', 'creamer', 'cottage cheese',
    'kefir', 'ghee',
  ],
  deli: [
    'hummus', 'salsa', 'guacamole', 'dip', 'tzatziki', 'deli', 'salami', 'prosciutto', 'pesto', 'sandwich', 'wrap',
    'sushi', 'rotisserie', 'tofu', 'tempeh', 'fresh pasta', 'gnocchi',
  ],
  frozen: [
    'frozen', 'ice cream', 'gelato', 'sorbet', 'popsicle', 'pizza', 'orange chicken', 'mandarin orange chicken',
    'dumpling', 'potsticker', 'gyoza', 'burrito', 'waffle', 'frozen fruit', 'frozen vegetable', 'fried rice',
    'cauliflower gnocchi', 'mochi', 'tikka masala', 'ice',
  ],
  canned: [
    'canned', 'can of', 'tuna', 'black bean', 'chickpea', 'garbanzo', 'kidney bean', 'pinto bean', 'refried bean',
    'diced tomato', 'tomato sauce', 'tomato paste', 'marinara', 'marinara sauce', 'pasta sauce', 'enchilada sauce', 'soup', 'broth', 'stock', 'coconut milk',
    'jam', 'jelly', 'pickle', 'olive', 'salsa verde', 'artichoke',
  ],
  pantry: [
    'pasta', 'spaghetti', 'penne', 'rice', 'quinoa', 'oat', 'oatmeal', 'cereal', 'granola', 'flour', 'sugar', 'salt',
    'oil', 'olive oil', 'vinegar', 'spice', 'seasoning', 'everything but the bagel', 'peanut butter', 'almond butter',
    'cookie butter', 'honey', 'maple syrup', 'syrup', 'nut', 'almond', 'cashew', 'walnut', 'pecan', 'peanut',
    'baking soda', 'baking powder', 'yeast', 'vanilla', 'sauce', 'soy sauce', 'hot sauce', 'ketchup', 'mustard',
    'mayo', 'mayonnaise', 'dressing', 'noodle', 'ramen', 'lentil', 'bean', 'tea', 'coffee', 'cinnamon',
  ],
  snacks: [
    'chip', 'cracker', 'pretzel', 'popcorn', 'cookie', 'chocolate', 'dark chocolate', 'candy', 'gummy', 'bar',
    'granola bar', 'protein bar', 'trail mix', 'jerky', 'snack', 'peanut butter cup', 'plantain chip', 'dried fruit',
    'dried mango', 'brownie', 'joe-joe', 'joe joe',
  ],
  drinks: [
    'water', 'sparkling water', 'seltzer', 'soda', 'juice', 'orange juice', 'apple juice', 'lemonade', 'kombucha',
    'wine', 'beer', 'cider', 'cold brew', 'iced tea', 'sports drink', 'energy drink',
  ],
  household: [
    'paper towel', 'toilet paper', 'tissue', 'napkin', 'trash bag', 'garbage bag', 'foil', 'plastic wrap',
    'parchment', 'detergent', 'laundry', 'dish soap', 'sponge', 'cleaner', 'bleach', 'battery', 'light bulb', 'candle',
    'zip bag', 'ziploc',
  ],
  personal: [
    'shampoo', 'conditioner', 'soap', 'body wash', 'toothpaste', 'toothbrush', 'floss', 'deodorant', 'lotion',
    'sunscreen', 'razor', 'vitamin', 'medicine', 'ibuprofen', 'bandage', 'lip balm',
  ],
}

/** "Bananas" → "banana", "tomatoes" → "tomato", "berries" → "berry". Good enough for grocery names. */
function singular(word: string): string {
  if (word.length <= 3 || word.endsWith('ss')) return word
  if (word.endsWith('ies')) return `${word.slice(0, -3)}y`
  if (/(oes|ches|shes|xes)$/.test(word)) return word.slice(0, -2)
  if (word.endsWith('s')) return word.slice(0, -1)
  return word
}

function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map(singular)
}

interface Rule {
  category: Category
  words: string[]
}

const RULES: Rule[] = Object.entries(KEYWORDS).flatMap(([category, phrases]) =>
  phrases.map((phrase) => ({ category: category as Category, words: words(phrase) })),
)

/** Words that settle the category on their own, wherever they appear. */
const MODIFIERS: Record<string, Category> = { frozen: 'frozen', canned: 'canned' }

/**
 * Best guess at an item's category from its name. Longer phrase matches win;
 * between equal-length matches the later one wins, because the last word is
 * usually the thing itself ("banana bread" is bread, "chocolate milk" is milk).
 */
export function guessCategory(name: string): Category {
  const tokens = words(name)
  for (const token of tokens) {
    if (MODIFIERS[token]) return MODIFIERS[token]
  }

  let best: { category: Category; score: number } | null = null
  for (const rule of RULES) {
    const size = rule.words.length
    for (let start = 0; start + size <= tokens.length; start++) {
      if (rule.words.every((word, offset) => tokens[start + offset] === word)) {
        const score = size * 100 + start + size
        if (!best || score > best.score) best = { category: rule.category, score }
      }
    }
  }
  return best?.category ?? 'other'
}

/**
 * Makes a stored order safe to use: drops unknown or repeated ids and appends
 * any category that's missing (e.g. one added in a later version).
 */
export function normalizeCategoryOrder(order: readonly unknown[] | undefined): Category[] {
  const seen = new Set<Category>()
  for (const id of order ?? []) if (isCategory(id)) seen.add(id)
  for (const id of DEFAULT_CATEGORY_ORDER) seen.add(id)
  return [...seen]
}

/** Groups items by category in the given aisle order, keeping each group's own order. */
export function groupByCategory<T extends { category: Category }>(
  items: readonly T[],
  order: readonly Category[] = DEFAULT_CATEGORY_ORDER,
): { category: Category; items: T[] }[] {
  const rank = new Map(order.map((id, index) => [id, index]))
  const groups = new Map<Category, T[]>()
  for (const item of items) {
    const group = groups.get(item.category)
    if (group) group.push(item)
    else groups.set(item.category, [item])
  }
  return [...groups.entries()]
    .sort(([a], [b]) => (rank.get(a) ?? order.length) - (rank.get(b) ?? order.length))
    .map(([category, groupItems]) => ({ category, items: groupItems }))
}

/**
 * Moves a category one step past its neighbour among the `visible` categories
 * (the ones with items on screen), so every tap visibly moves the section even
 * when empty categories sit between them in the full order.
 */
export function moveCategory(
  order: readonly Category[],
  category: Category,
  offset: -1 | 1,
  visible: readonly Category[],
): Category[] {
  const shown = order.filter((id) => visible.includes(id))
  const neighbour = shown[shown.indexOf(category) + offset]
  if (!shown.includes(category) || !neighbour) return [...order]
  const without = order.filter((id) => id !== category)
  const at = without.indexOf(neighbour)
  without.splice(offset === -1 ? at : at + 1, 0, category)
  return without
}
