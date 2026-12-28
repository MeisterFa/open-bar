/** Fonts that ship with the app. Themes can only use these, so nothing is loaded from other servers. */
export type Font = { weight: number; scale: number; fallback: string; use: 'heading' | 'body' | 'both'; feel: string; line?: number; /** What is easier to read in the body font: amounts such as "50 ml", or all numbers. */ plain?: 'amounts' | 'all' }

export const FONTS: Record<string, Font> = {
  'Familjen Grotesk': { weight: 700, scale: 1, fallback: 'Arial, sans-serif', use: 'both', feel: 'clean, modern' },
  Limelight: { weight: 400, scale: 0.98, fallback: 'Georgia, serif', use: 'heading', feel: 'Art Deco, 1920s' },
  'Dela Gothic One': { weight: 400, scale: 0.95, fallback: 'Impact, sans-serif', use: 'heading', feel: 'loud, poster, print' },
  'Jersey 15': { weight: 400, scale: 1.24, fallback: 'monospace', use: 'heading', feel: 'pixel, video game' },
  Caprasimo: { weight: 400, scale: 0.95, fallback: 'Georgia, serif', use: 'heading', feel: 'warm, retro, summer' },
  Creepster: { weight: 400, scale: 1.1, fallback: 'Impact, sans-serif', use: 'heading', feel: 'horror, Halloween', plain: 'amounts' },
  Bungee: { weight: 400, scale: 0.85, fallback: 'Impact, sans-serif', use: 'heading', feel: 'street sign, 80s, club', plain: 'amounts' },
  Pacifico: { weight: 400, scale: 0.95, fallback: 'cursive', use: 'heading', feel: 'surf, tropical, handwritten', line: 1.45, plain: 'amounts' },
  'Playfair Display': { weight: 700, scale: 1, fallback: 'Georgia, serif', use: 'heading', feel: 'elegant, wedding' },
  'Mountains of Christmas': { weight: 700, scale: 1.1, fallback: 'cursive', use: 'heading', feel: 'Christmas, whimsical', plain: 'all' },
  Fredoka: { weight: 600, scale: 1, fallback: 'Arial, sans-serif', use: 'both', feel: 'playful, soft' },
  'Bebas Neue': { weight: 400, scale: 1.2, fallback: 'Impact, sans-serif', use: 'heading', feel: 'tall, sporty, poster', plain: 'amounts' },
  Orbitron: { weight: 700, scale: 0.88, fallback: 'Arial, sans-serif', use: 'heading', feel: 'space, science fiction', plain: 'amounts' },
  Rye: { weight: 400, scale: 0.92, fallback: 'Georgia, serif', use: 'heading', feel: 'western, saloon', plain: 'amounts' },
  'Josefin Sans': { weight: 600, scale: 1, fallback: 'Futura, sans-serif', use: 'both', feel: 'elegant, geometric' },
  Karla: { weight: 700, scale: 1, fallback: 'Arial, sans-serif', use: 'body', feel: 'friendly, plain' },
  Lexend: { weight: 600, scale: 0.95, fallback: 'Verdana, sans-serif', use: 'body', feel: 'very easy to read' },
  Figtree: { weight: 700, scale: 1, fallback: 'Arial, sans-serif', use: 'body', feel: 'friendly, round' },
}
