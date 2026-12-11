# Product library

Every product photo in the system, grouped the way the menu is, each with its Pidol's Manila Depot price (December 2026). This is the place to pick a photo for a screen.

**Use it for:** Finding the right photo and its blob for a menu tile, promo, app row or hero.  
**Not for:** Prices in production. Branch prices can differ; the live price comes from the menu service.

## Groups

| Group | Photos |
| --- | --- |
| Breads | 12: pandesal, ube cheese pandesal, double cheese bread, cheese bread, Spanish bread, cheese roll, kababayan, kalihim, pan de coco / ube / monggo, loaf bread, wheat bread, garlic bread and tostados |
| Ensaymada and pastries | 7: cheese, with cream, ube, ube with cream, salted egg, special cheesy (box of 8), cinnamon roll |
| Cakes and sweets | 9: mamon, mamon with cheese, pianono, egg pie, banana bread, brownies, pudding, yellow and ube cookies, heart custard cake |
| Gifts, jars and coffee | 4: ensaymada Happy Box, pianono Happy Box, cookie jars, coffee and pandesal |
| Scenes | 3: website hero, bakery spread, store counter at dawn |

## Rules

- Breads and pastries are shot on butter (#F0B04F), ube items on ube (#5E33A2), so `FoodPhoto` feathers them into the same ground.
- In code the photos are `sample.photos.<name>` (camelCase of the file name, e.g. `doubleCheeseBread`); the files are in Assets › Photography.
- All are AI-generated placeholders until the brand shoot. Two prices are still `[PRICE]`: the heart custard cake and coffee.

## Code

```jsx
const P = window.Pidols; const S = P.sample;
<P.ProductTile name="Double Cheese Bread" price="₱120.00" unit="13 pieces." image={S.photos.doubleCheeseBread} alt="Double cheese bread" />
```
