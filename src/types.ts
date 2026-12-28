export type Lang = 'en' | 'de'
export type Text = { en: string; de: string }
export type Unit = 'ml' | 'g' | 'piece'

export const ALCOHOL = ['rum', 'gin', 'vodka', 'agave', 'whiskey', 'brandy', 'spirit', 'liqueur', 'wine', 'beer', 'bitters'] as const
export type Alcohol = (typeof ALCOHOL)[number]

export type Ingredient = {
  name: Text
  unit: Unit
  /** Name for a single piece, like "Orange slice". */
  one?: Text
  /** Bottle or carton size in ml, for liquids. 0 means it is not bought in bottles, like coffee or homemade syrup. */
  pack?: number
  /** Kind of alcohol. Left out if there is none. Agave means tequila and mezcal. */
  alcohol?: Alcohol
  /** Colour of this ingredient in the layered glass drawing. */
  color: string
  /** Colour of the fruit slice on the rim, for citrus. */
  slice?: string
}
export type Ingredients = Record<string, Ingredient>

export type RecipeItem = { id: string; amount: number; unit: Unit }
export type GlassShape = 'highball' | 'rocks' | 'coupe' | 'martini' | 'wine' | 'flute' | 'mug' | 'shot'

export type Cocktail = {
  id: string
  name: string
  glass: GlassShape
  /** Colour of the finished drink. Mixed from the ingredients if left out. */
  color?: string
  ingredients: RecipeItem[]
  steps: { en?: string[]; de?: string[] }
  /** An official IBA cocktail. These are shown first. */
  classic?: boolean
  /** A lemonade, iced tea, soda or plain juice mix. These are shown last. */
  soft?: boolean
  /** Web address of the original recipe. */
  source?: string
}

export type ThemeColors = {
  page: string; pageText: string
  hero: string; heroText: string
  shelf: string; shelfText: string
  card: string; cardText: string
  picked: string; pickedText: string
  button: string; buttonText: string
  numbers: string; numbersText: string
  list: string; listText: string
  outline: string
}
/** How one part of the page meets the next. */
export type Edge = 'none' | 'wave' | 'zigzag' | 'steps' | 'fans' | 'film' | 'grass' | 'drips' | 'snow' | 'stripes' | 'rope' | 'glow'
/** A quiet pattern behind the drinks and the numbers. */
export type Pattern = 'none' | 'bubbles' | 'gingham' | 'pixels' | 'halftone' | 'curtain' | 'grid' | 'tapa' | 'planks' | 'bats' | 'fans' | 'circles' | 'flakes'
export type Theme = {
  id: string
  name: Text
  occasion: Text
  colors: ThemeColors
  fonts: { heading: string; body: string }
  corners: 'square' | 'soft' | 'round' | 'arch' | 'pixel' | 'slim'
  cocktails: 'cards' | 'rows' | 'glasses' | 'posters'
  glass: 'layers' | 'flat' | 'line' | 'print' | 'pixel'
  picturePlace: 'beside' | 'above' | 'below' | 'behind' | 'full'
  /** Both can be left out for a plain design. */
  edge?: Edge
  pattern?: Pattern
  /** A complete SVG drawing, or an empty string for no picture. */
  picture: string
}

/** One cocktail in a party. `fixed` is a number the organiser typed; null lets the app choose. */
export type Pick = { id: string; fixed: number | null }
export type Party = {
  name: string
  /** yyyy-mm-dd, or empty */
  date: string
  theme: string
  /** Only set when the party uses a theme that is not part of the app. */
  customTheme?: Theme
  total: number
  picks: Pick[]
  /** Ingredient ids ticked off on the shopping list. */
  bought: string[]
}
