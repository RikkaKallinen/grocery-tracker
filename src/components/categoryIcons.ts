import {
  Apple,
  Bath,
  Beef,
  Cookie,
  Croissant,
  CupSoda,
  Milk,
  Sandwich,
  ShoppingBasket,
  Snowflake,
  Soup,
  SprayCan,
  Wheat,
  type LucideIcon,
} from 'lucide-react'
import type { Category } from '../lib/categories'

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  produce: Apple,
  bakery: Croissant,
  meat: Beef,
  dairy: Milk,
  deli: Sandwich,
  frozen: Snowflake,
  canned: Soup,
  pantry: Wheat,
  snacks: Cookie,
  drinks: CupSoda,
  household: SprayCan,
  personal: Bath,
  other: ShoppingBasket,
}
