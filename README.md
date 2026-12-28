<div align="center">

# Open Bar

**Pick the cocktails for your party. Get a shopping list with as little left over as possible.**

[**Open the app**](https://meisterfa.github.io/open-bar/) · [Add a cocktail](#add-a-cocktail) · [Recipe sources](#where-the-recipes-come-from)

<a href="https://meisterfa.github.io/open-bar/"><img src="docs/start.png" width="840" alt="Start page of the app for a 30th birthday, with a big orange drink by the sea"></a>

</div>

## What it does

- **More than 1,500 cocktails**, over 430 of them without alcohol.
- **An exact shopping list.** You say how many drinks you want to serve, the app works out how many full bottles that is.
- **Suggestions** for cocktails that use what is already on your list, or for something different.
- **A party menu** in full screen for the phone or tablet at the bar. Tap a drink for its recipe, or mark it as sold out.
- **Save and share.** Your party stays in your own browser. You can download it or send it as a link.
- **English and German.**

| Shopping list | Party menu |
|:---:|:---:|
| <img src="docs/list.png" width="410" alt="Shopping list with bottles, for example one 0.7 litre bottle of vodka with 0.15 litres to spare"> | <img src="docs/menu.png" width="410" alt="Party menu in pixel style with Mojito, Aperol Spritz and two more drinks"> |

### Twelve designs

Every party can have its own look: Layers, Arcade, Disco, Grand Bar, Neon, Premiere, Riviera, Saloon, Spooky, Tiki, Winter Hut or Zine.

<img src="docs/designs.png" width="840" alt="The start page in all twelve designs">

### How the drinks are planned

- The total you enter is kept exactly. Numbers you type yourself are never changed.
- The app starts with an even split and may move each cocktail by up to 20 percent, always in whole drinks.
- It looks for the splits that leave the least in opened bottles. Among all splits within half a bottle of the best, it takes the most even one.
- Liquids are rounded up to full bottles. The list marks anything with less than 3 percent to spare.

## Add a cocktail

You need a free GitHub account. Search in the app first, the drink may already be there.

1. Open the [`cocktails`](cocktails) folder, choose **Add file**, then **Create new file**.
2. Name it after the drink, in small letters with dashes, for example `gin-fizz.json`.
3. Paste this example and change it. All amounts are for **one drink**.

   ```json
   {
     "name": "Gin Fizz",
     "glass": "highball",
     "color": "#f6f0b8",
     "ingredients": [
       { "id": "gin", "amount": 50, "unit": "ml" },
       { "id": "lemon-juice", "amount": 30, "unit": "ml" },
       { "id": "sugar-syrup", "amount": 20, "unit": "ml" },
       { "id": "soda-water", "amount": 80, "unit": "ml" }
     ],
     "steps": {
       "en": ["Shake everything except the soda water with ice.", "Strain into the glass and top up with soda water."],
       "de": ["Alles außer dem Sodawasser mit Eis schütteln.", "Ins Glas abseihen und mit Sodawasser auffüllen."]
     }
   }
   ```

4. Choose **Propose new file** and open a pull request. A check runs by itself and tells you if something is wrong.

You don't need a picture, the app draws the glass from the recipe.

| Field | Needed | What to write |
|---|:---:|---|
| `name` | yes | Name of the drink |
| `glass` | yes | `highball`, `rocks`, `coupe`, `martini`, `wine`, `flute`, `mug` or `shot` |
| `ingredients` | yes | Take the `id` and `unit` from [`ingredients.json`](ingredients.json) |
| `steps` | yes | At least one language. The app shows that one if the other is missing. |
| `color` | no | Colour of the finished drink |
| `source` | no | Web address of the original recipe |
| `classic` | no | `true` only for official IBA cocktails. They come first in the app. |
| `soft` | no | `true` for lemonades, iced teas, sodas and plain juice mixes. They come last in the app. |

<details>
<summary><b>Your ingredient is missing?</b></summary>

Check [`ingredients.json`](ingredients.json) first, because shared ingredients are what keeps the shopping list short. If yours is really missing, add a line in the same pull request:

```json
"elderflower-syrup": { "name": { "en": "Elderflower syrup", "de": "Holunderblütensirup" }, "unit": "ml", "pack": 700, "color": "#f3f0c0" }
```

| Field | What to write |
|---|---|
| `unit` | `ml`, `g` or `piece` |
| `pack` | Only for liquids: the usual bottle size in ml in Germany. Write `0` if nobody buys it in bottles, like coffee or homemade syrup. |
| `color` | Colour of the ingredient in the layered glasses |
| `slice` | Only for citrus juices: colour of the fruit on the rim |
| `one` | For things you count, the name of a single one: `{ "en": "Orange slice", "de": "Orangenscheibe" }` |
| `alcohol` | Only if it contains alcohol: `rum`, `gin`, `vodka`, `agave` (tequila and mezcal), `whiskey`, `brandy`, `spirit`, `liqueur`, `wine`, `beer` or `bitters`. The filter buttons use this. |

</details>

## Add a design

Copy a file in the [`themes`](themes) folder, give it a new name, change it and open a pull request. The fonts to choose from are in [`src/fonts.ts`](src/fonts.ts).

`edge` is how one part of the page meets the next, for example `wave`, `drips` or `snow`. `pattern` is the quiet pattern behind the drinks. Both can be left out, and all names are in [`src/ui/decor.ts`](src/ui/decor.ts).

A design has only colours, fonts from that list, shapes and one SVG picture. The check rejects program code, links to other sites and text that is too hard to read.

## Work on the app

You need [Node.js](https://nodejs.org) 24 or newer. Run `npm install` once, then:

| Command | What it does |
|---|---|
| `npm run dev` | Starts the app on your computer |
| `npm run check` | Checks recipes, ingredients and designs |
| `npm test` | Tests the planning |
| `npm run build` | Builds the finished page into `dist` |
| `npm run sources` | Updates the list of recipe sources |

<details>
<summary><b>Put your own copy on GitHub Pages</b></summary>

1. Push this folder to a public repository with the branch `main`.
2. In the repository, open **Settings**, then **Pages**, and set **Source** to **GitHub Actions**.
3. Run the **Publish** workflow once under **Actions**, or push again. From then on every change on `main` is published by itself.

To make sure nothing goes live unseen, protect `main` under **Settings**, **Rules**, and require a pull request and the **Check** workflow.

</details>

## Where the recipes come from

| Source | Recipes | |
|---|--:|---|
| [Bar Assistant data](https://github.com/bar-assistant/data) | about&nbsp;790 | Open collection, MIT License. Most of its recipes name the site they come from, and that site is in the list below. |
| [Open Drinks](https://github.com/alfg/opendrinks) | 340 | Open collection, MIT License |
| Recipe sites, food blogs and makers of alcohol-free spirits | about&nbsp;390 | Alcohol-free drinks, picked one by one |

**[SOURCES.md](SOURCES.md) has the exact web address of each recipe.** The app links to it too. Only the Hermosillo has none, it comes from a printed bar menu.

<!-- sites -->
<details>
<summary><b>All 157 sites</b></summary>

| Site (recipes) | Site (recipes) | Site (recipes) |
|---|---|---|
| [github.com/alfg/opendrinks](https://github.com/alfg/opendrinks) (340) | [theeducatedbarfly.com](https://www.theeducatedbarfly.com) (2) | [kaufda.de](https://www.kaufda.de) (1) |
| [punchdrink.com](https://punchdrink.com) (220) | [youtube.com](https://www.youtube.com) (2) | [kindredcocktails.com](https://kindredcocktails.com) (1) |
| [imbibemagazine.com](https://imbibemagazine.com) (181) | [abeautifulmess.com](https://abeautifulmess.com) (1) | [kochgourmet.com](https://www.kochgourmet.com) (1) |
| [iba-world.com](https://iba-world.com) (89) | [abitwholesomely.com](http://www.abitwholesomely.com) (1) | [lafujimama.com](https://lafujimama.com) (1) |
| [thefeedfeed.com](https://thefeedfeed.com) (67) | [acalculatedwhisk.com](https://www.acalculatedwhisk.com) (1) | [laurenslatest.com](https://laurenslatest.com) (1) |
| [github.com/bar-assistant/data](https://github.com/bar-assistant/data) (60) | [againstallgrain.com](http://againstallgrain.com) (1) | [loveandoliveoil.com](https://www.loveandoliveoil.com) (1) |
| [ritualzeroproof.com](https://www.ritualzeroproof.com) (60) | [alliannaskitchen.com](https://alliannaskitchen.com) (1) | [masterclass.com](https://www.masterclass.com) (1) |
| [liberandcompany.com](https://www.liberandcompany.com) (42) | [allthehealthythings.com](https://allthehealthythings.com) (1) | [merryabouttown.com](https://merryabouttown.com) (1) |
| [tuxedono2.com](https://tuxedono2.com) (29) | [amazon.com](https://www.amazon.com) (1) | [mixable.de](https://www.mixable.de) (1) |
| [bonappetit.com](https://www.bonappetit.com) (25) | [apinchofadventure.com](https://apinchofadventure.com) (1) | [mocktail-liebe.de](https://mocktail-liebe.de) (1) |
| [stevethebartender.com.au](https://app.stevethebartender.com.au) (25) | [apt2bbakingco.com](https://apt2bbakingco.com) (1) | [mocktailrezepte.de](https://www.mocktailrezepte.de) (1) |
| [liquor.com](https://www.liquor.com) (22) | [baranddrink.com](https://baranddrink.com) (1) | [moodymixologist.com](https://moodymixologist.com) (1) |
| [reddit.com](https://www.reddit.com) (22) | [barkeepernation.com](https://barkeepernation.com) (1) | [mydiaryofus.com](https://mydiaryofus.com) (1) |
| [cocktailvirgin.blogspot.com](https://cocktailvirgin.blogspot.com) (20) | [barpretending.com](https://barpretending.com) (1) | [nourishingamy.com](https://nourishingamy.com) (1) |
| [diffordsguide.com](https://www.diffordsguide.com) (19) | [bbc.co.uk](https://www.bbc.co.uk) (1) | [ocean-prime.com](http://www.ocean-prime.com) (1) |
| [themanual.com](https://www.themanual.com) (19) | [bessiebakes.com](http://www.bessiebakes.com) (1) | [offthewheatenpathtt.com](https://offthewheatenpathtt.com) (1) |
| [grouchy-bartender.com](https://www.grouchy-bartender.com) (17) | [botanica.hr](https://botanica.hr) (1) | [ohhowcivilized.com](https://www.ohhowcivilized.com) (1) |
| [cocktaildreams.de](https://www.cocktaildreams.de) (14) | [caligirlcooking.com](https://www.caligirlcooking.com) (1) | [ohsodelicioso.com](https://ohsodelicioso.com) (1) |
| [thespruceeats.com](https://www.thespruceeats.com) (14) | [chefadora.com](https://www.chefadora.com) (1) | [paleoglutenfreeguy.com](https://paleoglutenfreeguy.com) (1) |
| [tasteandtellblog.com](https://www.tasteandtellblog.com) (11) | [chelseasmessyapron.com](https://www.chelseasmessyapron.com) (1) | [party-spiele.com](https://www.party-spiele.com) (1) |
| [acouplecooks.com](https://www.acouplecooks.com) (10) | [cincyshopper.com](https://cincyshopper.com) (1) | [partytrick.com](https://partytrick.com) (1) |
| [en.wikipedia.org](https://en.wikipedia.org) (9) | [cocktailexplorer.co](https://www.cocktailexplorer.co) (1) | [patrontequila.com](https://www.patrontequila.com) (1) |
| [foodnetwork.com](https://www.foodnetwork.com) (7) | [completelydelicious.com](https://www.completelydelicious.com) (1) | [pinkowlkitchen.com](https://pinkowlkitchen.com) (1) |
| [landratsamt-roth.de](https://www.landratsamt-roth.de) (7) | [cookidoo.international](https://cookidoo.international) (1) | [prinzessinnenschmarrn.de](https://prinzessinnenschmarrn.de) (1) |
| [lyres.com](https://lyres.com) (7) | [crateandbarrel.com](https://www.crateandbarrel.com) (1) | [rondiplomatico.com](https://rondiplomatico.com) (1) |
| [jeffreymorgenthaler.com](https://jeffreymorgenthaler.com) (6) | [delmaguey.com](https://delmaguey.com) (1) | [ruchiskitchen.com](https://www.ruchiskitchen.com) (1) |
| [themediterraneandish.com](https://www.themediterraneandish.com) (6) | [downtondistillery.com](https://downtondistillery.com) (1) | [sainsburysmagazine.co.uk](https://www.sainsburysmagazine.co.uk) (1) |
| [cocktailsdistilled.com](https://cocktailsdistilled.com) (5) | [drinkexistence.com](https://www.drinkexistence.com) (1) | [saltandbaker.com](https://saltandbaker.com) (1) |
| [thelittleepicurean.com](https://www.thelittleepicurean.com) (5) | [drinkfreespirits.com](https://drinkfreespirits.com) (1) | [saveur.com](https://www.saveur.com) (1) |
| [alpenz.com](https://alpenz.com) (4) | [drinkinghobby.com](https://drinkinghobby.com) (1) | [seedlipdrinks.com](https://www.seedlipdrinks.com) (1) |
| [blog.sectionyellow.com](https://blog.sectionyellow.com) (4) | [drinklab.org](https://www.drinklab.org) (1) | [shewearsmanyhats.com](https://shewearsmanyhats.com) (1) |
| [seriouseats.com](https://www.seriouseats.com) (4) | [drunkardsalmanac.com](https://drunkardsalmanac.com) (1) | [sixsistersstuff.com](https://www.sixsistersstuff.com) (1) |
| [101cookbooks.com](https://www.101cookbooks.com) (3) | [elevatedcraft.com](https://elevatedcraft.com) (1) | [slurrp.com](https://www.slurrp.com) (1) |
| [alwaysusebutter.com](https://alwaysusebutter.com) (3) | [epflicht.ulb.uni-bonn.de](https://epflicht.ulb.uni-bonn.de) (1) | [smartguyinatie.com](https://www.smartguyinatie.com) (1) |
| [elitetraveler.com](https://elitetraveler.com) (3) | [epicurious.com](https://www.epicurious.com) (1) | [sohohouse.com](https://www.sohohouse.com) (1) |
| [mindfulmocktail.com](https://mindfulmocktail.com) (3) | [ericscocktailguide.com](https://www.ericscocktailguide.com) (1) | [somegoodcleanfun.com](https://somegoodcleanfun.com) (1) |
| [snixykitchen.com](https://www.snixykitchen.com) (3) | [fedandfit.com](https://fedandfit.com) (1) | [somethingswanky.com](https://www.somethingswanky.com) (1) |
| [sunset.com](https://sunset.com) (3) | [flavorfulife.com](https://flavorfulife.com) (1) | [statelinedistillery.com](https://www.statelinedistillery.com) (1) |
| [vinepair.com](https://vinepair.com) (3) | [floraandvino.com](https://floraandvino.com) (1) | [tanqueray.com](https://www.tanqueray.com) (1) |
| [barfaith.com](https://barfaith.com) (2) | [food.com](https://www.food.com) (1) | [tassimo.com](https://www.tassimo.com) (1) |
| [bbcgoodfoodme.com](https://bbcgoodfoodme.com) (2) | [foodbanjo.com](https://www.foodbanjo.com) (1) | [thecuriousdrinker.com](https://www.thecuriousdrinker.com) (1) |
| [cocktailclub.com](https://cocktailclub.com) (2) | [freisescornerbar.com](https://freisescornerbar.com) (1) | [thefirstyearblog.com](https://thefirstyearblog.com) (1) |
| [cocktailpartyapp.com](https://cocktailpartyapp.com) (2) | [fuersie.de](https://www.fuersie.de) (1) | [theflavorbender.com](https://www.theflavorbender.com) (1) |
| [cookwithmanali.com](https://www.cookwithmanali.com) (2) | [galumbi.com](https://www.galumbi.com) (1) | [theforkedspoon.com](https://theforkedspoon.com) (1) |
| [corpserevived.com](https://www.corpserevived.com) (2) | [golubkakitchen.com](http://golubkakitchen.com) (1) | [themerrythought.com](http://themerrythought.com) (1) |
| [foodandwine.com](https://www.foodandwine.com) (2) | [hannahcooking.com](https://hannahcooking.com) (1) | [thesocialsipper.com](https://thesocialsipper.com) (1) |
| [forums.egullet.org](https://forums.egullet.org) (2) | [hummingbirdhigh.com](https://www.hummingbirdhigh.com) (1) | [thevgnway.com](https://thevgnway.com) (1) |
| [foulmouthgourmet.com](https://foulmouthgourmet.com) (2) | [iamafoodblog.com](https://iamafoodblog.com) (1) | [thewoodenskillet.com](https://thewoodenskillet.com) (1) |
| [makemeacocktail.com](https://makemeacocktail.com) (2) | [ilegalmezcal.com](https://www.ilegalmezcal.com) (1) | [washingtonpost.com](https://www.washingtonpost.com) (1) |
| [mybartender.com](https://mybartender.com) (2) | [instagram.com](https://www.instagram.com) (1) | [whiskaffair.com](https://www.whiskaffair.com) (1) |
| [rachelcooks.com](https://www.rachelcooks.com) (2) | [jessicagavin.com](https://www.jessicagavin.com) (1) | [wilfredsdrinks.com](https://www.wilfredsdrinks.com) (1) |
| [sipsfromscripts.com](https://sipsfromscripts.com) (2) | [journal.hr](https://www.journal.hr) (1) |  |
| [tastingtable.com](https://www.tastingtable.com) (2) | [kalejunkie.com](https://kalejunkie.com) (1) |  |

</details>
<!-- /sites -->

<details>
<summary><b>What is different from the original recipes</b></summary>

The recipes were converted to ml, g and pieces, and the steps were written new in English and German. The amount of ice is an estimate, and drinks for a whole bowl or jug were scaled down to one glass.

For the alcohol-free drinks from recipe sites:

- Where a recipe only says "top up", the amount was chosen to fit the glass.
- Foam comes from chickpea water (aquafaba) instead of raw egg white. The Citrus Fizz needs a whole egg, so use a pasteurised one.
- Aromatic bitters are left out, because the usual ones contain alcohol.
- Recipes that name one brand of alcohol-free spirit use the general kind, such as alcohol-free gin.
- Recipes that name one brand of soda or canned drink use the general kind, or fruit juice and soda water.
- A few homemade cordials and mixes are built from single ingredients instead, for example grapefruit juice and cinnamon syrup.
- The Cardamom-Rose Thandai is a bhang recipe without the cannabis.

</details>

The licence texts of both collections are in [`public/recipe-credits.txt`](public/recipe-credits.txt). Please keep that file, the licences ask for it.

If something looks wrong, fix the file and open a pull request.
