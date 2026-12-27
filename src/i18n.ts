import type { Kind } from './logic/suggest.ts'
import type { GlassShape, Lang, Text, Unit } from './types.ts'

const en = {
  app: 'Cocktail Party Planner',
  headline: ['Pick the cocktails.', 'Get the shopping list.'],
  intro: 'Choose your drinks, set how many you want to serve, and see exactly which bottles to buy.',
  start: 'Start a party', open: 'Open a saved party', menu: 'Show party menu',
  navParty: 'Your party', navCocktails: 'Cocktails', navList: 'Shopping list', skip: 'Skip to your party',
  otherLang: 'Deutsch',
  partyTitle: 'Your party', nameLabel: 'What are you celebrating?', namePlaceholder: "Lena's birthday", dateLabel: 'Date',
  themeLabel: 'Theme', themeMake: 'Make your own theme', themeOwn: 'Your own theme',
  cocktailsTitle: 'Choose your cocktails', searchLabel: 'Search by name or ingredient', noMatch: 'No cocktail matches your search.',
  add: 'Add', picked: 'In your party', removeHint: (n: string) => `Remove ${n} from your party`, addHint: (n: string) => `Add ${n} to your party`,
  recipe: 'Recipe', recipeOf: (n: string) => `Recipe for ${n}`, layersNote: 'Same colour, same ingredient. Amounts in ml for one drink.', noAlcohol: 'Alcohol-free',
  filterLabel: 'Show only', allDrinks: 'All', found: (n: number) => (n === 1 ? '1 cocktail' : `${n.toLocaleString('en-GB')} cocktails`), showMore: 'Show more', showAll: (n: number, kind: string) => `Show all ${n}: ${kind}`, all: (n: number) => `All ${n}`,
  toNumbers: 'How many drinks?', dashes: (n: number) => (n === 1 ? '1 dash' : `${n} dashes`), source: 'Original recipe', credits: 'Recipes from Bar Assistant and Open Drinks',
  scrollBack: 'Scroll back', scrollOn: 'Scroll on',
  fitsTitle: 'Fits your list', fitsText: 'Uses mostly what you already need to buy.', differentTitle: 'Something different', differentText: 'A new style for only a few extra things.',
  nothingExtra: 'Nothing extra to buy', extra: (list: string) => `Also needs: ${list}`,
  drinks: (n: number) => (n === 1 ? '1 drink' : `${n} drinks`),
  numbersTitle: 'How many drinks?', totalLabel: 'Drinks in total', numbersText: 'The app spreads them evenly and shifts a few, so less is left over. Change a number to fix it.',
  allFixed: 'All numbers are fixed, so this is their sum.', raised: (n: number) => `Your fixed numbers need a total of at least ${n}, so the app uses that.`,
  fewer: (n: string) => `Fewer ${n}`, more: (n: string) => `More ${n}`, numberOf: (n: string) => `Number of ${n}`, fixed: 'Fixed', auto: 'Let the app decide',
  listTitle: 'What to buy', listEmpty: 'Choose at least one cocktail to see your shopping list.', needed: (a: string) => `${a} needed`, spare: (a: string) => `${a} spare`,
  noSpare: 'nothing spare', hardlySpare: (a: string) => `only ${a} spare`, tightNote: 'Marked items have almost nothing spare. One more bottle is safer if people pour generously.',
  copyList: 'Copy list', print: 'Print', copied: 'Copied', bought: (n: number, all: number) => `${n} of ${all} ticked off`,
  shareTitle: 'Save and share', shareText: 'This browser remembers your party. Download it to keep it safe or to open it on another device.',
  download: 'Download party', copyLink: 'Copy link', restart: 'Start over', shareNote: 'Friends get their own copy. Later changes are not synced.', linkTheme: 'Your own theme is too big for a link. Send the downloaded file to share it.',
  linkManual: 'Copy this link:',
  footerCocktail: 'Missing a cocktail?', footerAdd: 'Add it on GitHub', footerLocal: 'You can add it once the app is on GitHub.',
  close: 'Close', cancel: 'Cancel', full: 'Full screen', back: 'Back to planning', menuEmpty: 'No cocktails chosen yet.', menuHint: 'Tap a cocktail for the recipe.',
  soldOut: 'Sold out', markSold: 'Mark as sold out', markThere: 'Available again', forOne: 'For one drink',
  restartTitle: 'Start over?', restartText: 'This removes your party from this browser. Download it first if you want to keep it.', restartYes: 'Remove and start over',
  replaceTitle: 'Open this party?', replaceText: (n: string) => `This replaces your current party${n ? ` "${n}"` : ''} in this browser. Download it first if you want to keep it.`, replaceYes: 'Open and replace',
  badFile: 'This is not a party file from this app.', badLink: 'This link is incomplete or damaged. Ask for a new one.', missing: (list: string) => `These cocktails are no longer in the app and were left out: ${list}`,
  themeLost: 'The theme of this party is not available here, so you see the standard one.', noStorage: 'This browser does not let the app remember your party. Download it before you close the page.',
  dismiss: 'Dismiss',
  makerTitle: 'Make your own theme', makerIntro: 'Your own AI assistant designs it. This app gives you the right prompt and checks the answer.',
  maker1: 'Describe the occasion', makerPlaceholder: 'Halloween party in an old castle', makerCopy: 'Copy prompt', makerSee: 'See the prompt',
  maker2: 'Paste the answer', maker2Text: 'Give the prompt to an AI assistant, then paste the whole answer here.', makerTry: 'Check and preview',
  makerProblems: 'The theme needs a few fixes', makerCopyProblems: 'Copy fixes for the assistant', maker3: 'Looks good?', makerUse: 'Use for this party',
  makerPropose: 'Suggest it for everyone on GitHub', makerProposeText: 'This copies the theme and opens GitHub. Paste it there. You need a free GitHub account.', makerNotJson: 'No theme found in this text. Paste the whole answer, including the curly brackets.',
}
export type Strings = typeof en

const de: Strings = {
  app: 'Cocktail Party Planner',
  headline: ['Cocktails auswählen.', 'Einkaufsliste bekommen.'],
  intro: 'Wähle deine Drinks, leg fest, wie viele du ausschenken willst, und sieh genau, welche Flaschen du brauchst.',
  start: 'Party planen', open: 'Gespeicherte Party öffnen', menu: 'Partykarte zeigen',
  navParty: 'Deine Party', navCocktails: 'Cocktails', navList: 'Einkaufsliste', skip: 'Direkt zu deiner Party',
  otherLang: 'English',
  partyTitle: 'Deine Party', nameLabel: 'Was feierst du?', namePlaceholder: 'Lenas Geburtstag', dateLabel: 'Datum',
  themeLabel: 'Design', themeMake: 'Eigenes Design erstellen', themeOwn: 'Dein eigenes Design',
  cocktailsTitle: 'Wähle deine Cocktails', searchLabel: 'Nach Name oder Zutat suchen', noMatch: 'Kein Cocktail passt zu deiner Suche.',
  add: 'Hinzufügen', picked: 'Auf deiner Party', removeHint: (n) => `${n} von deiner Party entfernen`, addHint: (n) => `${n} zu deiner Party hinzufügen`,
  recipe: 'Rezept', recipeOf: (n) => `Rezept für ${n}`, layersNote: 'Gleiche Farbe, gleiche Zutat. Mengen in ml für einen Drink.', noAlcohol: 'Alkoholfrei',
  filterLabel: 'Nur zeigen', allDrinks: 'Alle', found: (n) => (n === 1 ? '1 Cocktail' : `${n.toLocaleString('de-DE')} Cocktails`), showMore: 'Mehr zeigen', showAll: (n, kind) => `Alle ${n} zeigen: ${kind}`, all: (n) => `Alle ${n}`,
  toNumbers: 'Wie viele Drinks?', dashes: (n) => (n === 1 ? '1 Spritzer' : `${n} Spritzer`), source: 'Originalrezept', credits: 'Rezepte von Bar Assistant und Open Drinks',
  scrollBack: 'Zurückblättern', scrollOn: 'Weiterblättern',
  fitsTitle: 'Passt zu deiner Liste', fitsText: 'Nutzt vor allem, was du sowieso kaufst.', differentTitle: 'Mal was anderes', differentText: 'Ein neuer Stil für wenige zusätzliche Zutaten.',
  nothingExtra: 'Nichts extra zu kaufen', extra: (list) => `Braucht noch: ${list}`,
  drinks: (n) => (n === 1 ? '1 Drink' : `${n} Drinks`),
  numbersTitle: 'Wie viele Drinks?', totalLabel: 'Drinks insgesamt', numbersText: 'Die App verteilt sie gleichmäßig und verschiebt ein paar, damit weniger übrig bleibt. Ändere eine Zahl, um sie festzulegen.',
  allFixed: 'Alle Zahlen sind festgelegt, das hier ist ihre Summe.', raised: (n) => `Deine festen Zahlen brauchen insgesamt mindestens ${n} Drinks, deshalb rechnet die App damit.`,
  fewer: (n) => `Weniger ${n}`, more: (n) => `Mehr ${n}`, numberOf: (n) => `Anzahl ${n}`, fixed: 'Fest', auto: 'App entscheiden lassen',
  listTitle: 'Das brauchst du', listEmpty: 'Wähle mindestens einen Cocktail, um deine Einkaufsliste zu sehen.', needed: (a) => `${a} gebraucht`, spare: (a) => `${a} Reserve`,
  noSpare: 'keine Reserve', hardlySpare: (a) => `nur ${a} Reserve`, tightNote: 'Bei markierten Zutaten bleibt fast nichts übrig. Eine Flasche mehr ist sicherer, falls großzügig eingeschenkt wird.',
  copyList: 'Liste kopieren', print: 'Drucken', copied: 'Kopiert', bought: (n, all) => `${n} von ${all} abgehakt`,
  shareTitle: 'Speichern und teilen', shareText: 'Dieser Browser merkt sich deine Party. Lade sie herunter, um sie sicher aufzubewahren oder auf einem anderen Gerät zu öffnen.',
  download: 'Party herunterladen', copyLink: 'Link kopieren', restart: 'Neu anfangen', shareNote: 'Freunde bekommen ihre eigene Kopie. Spätere Änderungen werden nicht übertragen.', linkTheme: 'Dein eigenes Design ist zu groß für einen Link. Schick die heruntergeladene Datei, um es zu teilen.',
  linkManual: 'Kopiere diesen Link:',
  footerCocktail: 'Fehlt ein Cocktail?', footerAdd: 'Auf GitHub hinzufügen', footerLocal: 'Du kannst ihn hinzufügen, sobald die App auf GitHub ist.',
  close: 'Schließen', cancel: 'Abbrechen', full: 'Vollbild', back: 'Zurück zur Planung', menuEmpty: 'Noch keine Cocktails ausgewählt.', menuHint: 'Tippe auf einen Cocktail für das Rezept.',
  soldOut: 'Ausverkauft', markSold: 'Als ausverkauft markieren', markThere: 'Wieder verfügbar', forOne: 'Für einen Drink',
  restartTitle: 'Neu anfangen?', restartText: 'Das entfernt deine Party aus diesem Browser. Lade sie vorher herunter, wenn du sie behalten willst.', restartYes: 'Entfernen und neu anfangen',
  replaceTitle: 'Diese Party öffnen?', replaceText: (n) => `Das ersetzt deine aktuelle Party${n ? ` „${n}“` : ''} in diesem Browser. Lade sie vorher herunter, wenn du sie behalten willst.`, replaceYes: 'Öffnen und ersetzen',
  badFile: 'Das ist keine Party-Datei aus dieser App.', badLink: 'Dieser Link ist unvollständig oder beschädigt. Lass dir einen neuen schicken.', missing: (list) => `Diese Cocktails gibt es in der App nicht mehr, sie wurden weggelassen: ${list}`,
  themeLost: 'Das Design dieser Party gibt es hier nicht, deshalb siehst du das normale.', noStorage: 'Dieser Browser kann sich deine Party nicht merken. Lade sie herunter, bevor du die Seite schließt.',
  dismiss: 'Ausblenden',
  makerTitle: 'Eigenes Design erstellen', makerIntro: 'Dein eigener KI-Assistent entwirft es. Diese App gibt dir den passenden Prompt und prüft die Antwort.',
  maker1: 'Beschreib den Anlass', makerPlaceholder: 'Halloween-Party in einem alten Schloss', makerCopy: 'Prompt kopieren', makerSee: 'Prompt ansehen',
  maker2: 'Füg die Antwort ein', maker2Text: 'Gib den Prompt einem KI-Assistenten und füg dann die ganze Antwort hier ein.', makerTry: 'Prüfen und Vorschau zeigen',
  makerProblems: 'Am Design ist noch etwas zu ändern', makerCopyProblems: 'Änderungen für den Assistenten kopieren', maker3: 'Gefällt es dir?', makerUse: 'Für diese Party verwenden',
  makerPropose: 'Auf GitHub für alle vorschlagen', makerProposeText: 'Das kopiert das Design und öffnet GitHub. Füg es dort ein. Du brauchst ein kostenloses GitHub-Konto.', makerNotJson: 'In diesem Text steckt kein Design. Füg die ganze Antwort ein, mit den geschweiften Klammern.',
}
export const strings: Record<Lang, Strings> = { en, de }

export const glassNames: Record<GlassShape, Text> = {
  highball: { en: 'Highball glass', de: 'Longdrinkglas' }, rocks: { en: 'Tumbler', de: 'Tumbler' }, coupe: { en: 'Coupe glass', de: 'Cocktailschale' },
  martini: { en: 'Martini glass', de: 'Martiniglas' }, wine: { en: 'Wine glass', de: 'Weinglas' }, flute: { en: 'Champagne flute', de: 'Sektglas' }, mug: { en: 'Mug', de: 'Becher' },
  shot: { en: 'Shot glass', de: 'Shotglas' },
}

/** Names for the filter buttons and poster rows. */
export const kindNames: Record<Kind, Text> = {
  classic: { en: 'Classics', de: 'Klassiker' }, rum: { en: 'Rum', de: 'Rum' }, gin: { en: 'Gin', de: 'Gin' }, vodka: { en: 'Vodka', de: 'Wodka' }, agave: { en: 'Tequila and mezcal', de: 'Tequila und Mezcal' },
  whiskey: { en: 'Whiskey', de: 'Whiskey' }, brandy: { en: 'Brandy and cognac', de: 'Weinbrand und Cognac' }, liqueur: { en: 'Liqueur', de: 'Likör' }, wine: { en: 'Wine and vermouth', de: 'Wein und Wermut' }, beer: { en: 'Beer', de: 'Bier' },
  other: { en: 'More drinks', de: 'Weitere Drinks' }, none: { en: 'Alcohol-free', de: 'Alkoholfrei' },
}

const locale = { en: 'en-GB', de: 'de-DE' }
const num = (lang: Lang, n: number, digits = 2) => n.toLocaleString(locale[lang], { maximumFractionDigits: digits })
export function amount(lang: Lang, value: number, unit: Unit): string {
  if (unit === 'piece') return num(lang, value)
  const [small, big] = unit === 'ml' ? ['ml', 'L'] : ['g', 'kg']
  return value >= (unit === 'ml' ? 100 : 1000) ? `${num(lang, value / 1000)} ${big}` : `${num(lang, value, 1)} ${small}`
}
/** Amounts in a recipe stay in ml and g. */
export const recipeAmount = (lang: Lang, value: number, unit: Unit) => (unit === 'piece' ? num(lang, value) : `${num(lang, value, 1)} ${unit}`)
export const longDate = (lang: Lang, date: string) => new Date(`${date}T12:00:00`).toLocaleDateString(locale[lang], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
