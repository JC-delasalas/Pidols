// The Pidol's menu as Bread Club products. Items, sizes, flavours and prices come from the design
// system's menu (GitHub/Pidols canvas/Menu.dc.html, Manila Depot list, December 2026).
// Photos are /img/menu/<name> (AI placeholders until the brand shoot, like the design's).
import type { MenuSection, Product, ProductVariant } from '../types';

type Opt = Partial<Pick<Product, 'variants' | 'tags' | 'clubOnly' | 'samplePrice' | 'alt'>>;
const CAT: Record<MenuSection, Product['category']> = { piece: 'pastries', pack: 'breads', share: 'breads', boxes: 'pastries', jars: 'cakes', coffee: 'cakes' };
const P = (id: string, section: MenuSection, name: string, unit: string, price: number, image: string, description: string, o: Opt = {}): Product => ({
  id, section, category: CAT[section], name, unit, image: '/img/menu/' + image, description,
  price: o.variants ? Math.min(...o.variants.map((v) => v.price)) : price, ...o,
});
const V = (...v: [string, string, number][]): ProductVariant[] => v.map(([id, label, price]) => ({ id, label, price }));

export function menuCatalog(): Product[] {
  return [
    // Club exclusive (the monthly drop; price is a sample until Pidol's sets it)
    P('ube', 'piece', 'Ube Cheese Ensaymada', 'Club exclusive', 95, 'ube-ensaymada', 'This month’s Club exclusive: ube brioche, ube glaze and a heap of grated cheese. Only in the Bread Club, only this December.', { clubOnly: true, samplePrice: true, tags: ['club'], alt: 'Ube ensaymada topped with grated cheese' }),

    // Per piece
    P('mamon', 'piece', 'Mamon with Cheese', '1 piece', 35, 'mamon-with-cheese', 'Feather-light chiffon, butter, sugar and grated cheese.', { variants: V(['cheese', 'With cheese', 35], ['plain', 'Plain', 30]), alt: 'Mamon with grated cheese, one torn open' }),
    P('ens', 'piece', 'Cheese Ensaymada', '1 piece', 40, 'cheese-ensaymada-cream', 'Coiled brioche, buttercream and a snowfall of cheese.', { variants: V(['classic', 'Classic', 40], ['cream', 'With cream filling', 45]), tags: ['bestseller'], alt: 'Cheese ensaymada, one torn open to show the cream filling' }),
    P('salted-egg', 'piece', 'Salted Egg Ensaymada', '1 piece', 45, 'salted-egg-ensaymada', 'Buttercream, salted egg yolk and cheese.', { tags: ['new'], alt: 'Salted egg ensaymada, one cut in half' }),
    P('ube-ens', 'piece', 'Ube Ensaymada', '1 piece', 40, 'ube-ensaymada', 'Ube brioche and ube buttercream.', { variants: V(['classic', 'Classic', 40], ['cream', 'With cream filling', 45]), alt: 'Ube ensaymadas, one torn open' }),
    P('cinnamon', 'piece', 'Cinnamon Roll', '1 piece', 35, 'cinnamon-roll', 'Raisins, cinnamon and a white glaze.', { alt: 'Glazed cinnamon rolls with raisins' }),
    P('pan-de-coco', 'piece', 'Pan de Coco, Ube or Monggo', '1 piece', 35, 'pan-de-coco-ube-monggo', 'Soft filled buns. Pick your filling.', { variants: V(['coco', 'Pan de coco', 35], ['ube', 'Ube', 35], ['monggo', 'Monggo', 35]), alt: 'Pan de coco, ube and monggo buns torn open' }),
    P('banana', 'piece', 'Banana Bread', '1 piece', 38, 'banana-bread', 'Moist banana loaf, by the slice.', { alt: 'Slices of banana bread' }),
    P('eggpie', 'piece', 'Egg Pie', '1 slice', 45, 'egg-pie', 'Custard pie under a dark, caramelised top.', { variants: V(['slice', '1 slice', 45], ['whole', 'Whole small pie', 65]), tags: ['bestseller'], alt: 'Egg pie with a dark top, one slice cut out' }),
    P('brownie', 'piece', 'Brownie', '1 bar', 30, 'brownies', 'A fudgy bar with nuts.', { alt: 'A stack of fudgy brownies with nuts' }),

    // Per pack
    P('pandesal', 'pack', 'Pandesal', 'about 20 pcs', 35, 'pandesal', 'The morning roll. Soft and a little sweet inside, with a fine breadcrumb crust. A bag of about 20, best eaten while it’s still warm.', { tags: ['bestseller'], alt: 'Pandesal spilling from a paper bag' }),
    P('ubepandesal', 'pack', 'Ube Cheese Pandesal', '8 pcs', 85, 'ube-cheese-pandesal', 'Purple pandesal with a melty cheese and ube centre.', { tags: ['bestseller'], alt: 'Ube cheese pandesal pulled apart with melted cheese' }),
    P('wheat-pandesal', 'pack', 'Wheat Pandesal', 'about 8 pcs', 85, 'wheat-bread', 'Whole wheat pandesal, a little nuttier.', { alt: 'Wheat pandesal and a wheat loaf' }),
    P('wheat-bread', 'pack', 'Wheat Bread', 'about 10 slices', 85, 'wheat-bread', 'A sliced whole wheat loaf.', { alt: 'A sliced whole wheat loaf' }),
    P('buns', 'pack', 'Buns', '6 pcs', 38, 'pandesal', 'Soft, plain buns for sandwiches.', { alt: 'Soft bread buns' }),
    P('kalihim', 'pack', 'Kalihim', '12 pcs', 45, 'kalihim', 'The classic bread pudding bun with a sweet filling.', { variants: V(['classic', 'Classic', 45], ['ube', 'Ube', 45], ['pandan', 'Pandan', 45]), alt: 'Kalihim in red, pandan and ube' }),
    P('kababayan', 'pack', 'Kababayan', '6 pcs', 40, 'kababayan', 'Little gem-shaped muffins.', { alt: 'Kababayan muffins, one broken open' }),
    P('cheese-bread', 'pack', 'Cheese Bread', '10 pcs', 50, 'cheese-roll', 'Soft rolls with cheese baked in.', { alt: 'Cheese bread rolls' }),
    P('loaf', 'pack', 'Loaf Bread', 'about 12 slices', 35, 'loaf-bread', 'A soft sliced loaf in four flavours.', { variants: V(['plain', 'Plain', 35], ['ube', 'Ube', 38], ['pandan', 'Pandan', 38], ['choco', 'Choco', 40]), alt: 'Plain, ube, pandan and chocolate marble loaves' }),
    P('spanish', 'pack', 'Spanish Bread', '4 pcs', 40, 'spanish', 'Rolled in breadcrumbs around a sweet butter filling.', { tags: ['bestseller'], alt: 'Spanish bread rolls, one cut open' }),
    P('cheese-roll', 'pack', 'Cheese Roll', '4 pcs', 40, 'cheese-roll', 'Sugar-coated rolls around a cheese stick.', { alt: 'Sugar-coated cheese rolls, one cut to show the cheese' }),
    P('pudding', 'pack', 'Pudding', '6 slices', 35, 'pudding', 'Baked bread pudding with raisins.', { alt: 'Squares of bread pudding with raisins' }),
    P('cookies', 'pack', 'Yellow or Ube Cookies', '4 pcs', 35, 'yellow-ube-cookies', 'Crunchy twice-baked cookies.', { variants: V(['yellow', 'Yellow', 35], ['ube', 'Ube', 35]), alt: 'Yellow and ube cookie rusks' }),
    P('tostados', 'pack', 'Tostados', '8 slices', 25, 'garlic-bread-tostados', 'Crisp toasts for coffee.', { variants: V(['plain', 'Plain', 35], ['mamon', 'Mamon or pianono', 25]), alt: 'Sugared tostados' }),
    P('garlic', 'pack', 'Garlic Bread', 'about 40 slices', 35, 'garlic-bread-tostados', 'Crisp garlic toasts.', { alt: 'Garlic bread toasts' }),
    P('pianono', 'pack', 'Pianono', '5 slices', 70, 'pianono-rainbow', 'Rolled sponge in five flavours.', { variants: V(['classic', 'Classic', 70], ['ube', 'Ube', 75], ['pandan', 'Pandan', 75], ['strawberry', 'Strawberry', 78], ['choco', 'Choco', 80]), tags: ['bestseller'], alt: 'Pianono rolls in five flavours' }),

    // Sharing
    P('pianono-large', 'share', 'Pianono, large', '8 slices', 110, 'pianono-rainbow', 'The big roll, for the table.', { variants: V(['classic', 'Classic', 110], ['ube', 'Ube', 115], ['pandan', 'Pandan', 115], ['strawberry', 'Strawberry', 118], ['choco', 'Choco', 120]), alt: 'Pianono rolls in five flavours' }),
    P('brownies-4', 'share', 'Brownies', '4 bars', 130, 'brownies', '4 fudgy bars with nuts.', { alt: 'A stack of fudgy brownies with nuts' }),
    P('cheese-roll-6', 'share', 'Cheese Roll', '6 pcs', 115, 'cheese-roll', 'Sugar-coated cheese rolls for sharing.', { alt: 'Sugar-coated cheese rolls' }),
    P('special-cheesy', 'share', 'Special Cheesy Ensaymada', '8 pcs', 120, 'special-cheesy-ensaymada', 'A box of eight, extra cheese.', { variants: V(['classic', 'Classic', 120], ['ube', 'Ube and cheese', 125]), tags: ['new'], alt: 'A box of classic and ube cheesy ensaymada' }),
    P('cheese', 'share', 'Double Cheese Bread', '13 pcs', 120, 'double-cheese-bread', 'Thirteen pull-apart buns, cheese inside and on top.', { tags: ['bestseller'], alt: 'Pull-apart double cheese bread' }),

    // Happy Boxes
    P('box-cheese-roll', 'boxes', 'Cheese Roll Happy Box', '12 pcs', 350, 'cheese-roll', 'Twelve cheese rolls in a gift box.', { alt: 'A box of cheese rolls' }),
    P('box-big-ens', 'boxes', 'Big Ensaymada Happy Box', '6 pcs', 300, 'happy-box-ensaymada', 'Six big ensaymada in a gift box.', { alt: 'A Happy Box of big ensaymada' }),
    P('box-ens', 'boxes', 'Ensaymada Happy Box', '15 pcs', 350, 'happy-box-ensaymada', 'Fifteen ensaymada. Pick the mix.', { variants: V(['assorted', 'Assorted', 350], ['leche', 'De leche', 350], ['yema', 'Yema', 350], ['ube', 'Ube', 350], ['fruit', 'Fruit Festival', 350]), tags: ['bestseller'], alt: 'A Happy Box of assorted ensaymada' }),
    P('box-pianono', 'boxes', 'Pianono Happy Box', '32 slices', 440, 'happy-box-pianono', 'Thirty-two slices for parties.', { variants: V(['classic', 'All classic', 440], ['rainbow', 'Rainbow', 460], ['choco', 'All choco', 490]), alt: 'A box of rainbow pianono slices' }),

    // Jars
    P('broas', 'jars', 'Broas', 'about 18 pcs', 65, 'cookie-jars', 'Light ladyfinger biscuits in a jar.', { alt: 'Jars of cookies' }),
    P('choco-cookies', 'jars', 'Chocolate Cookies', 'about 18 pcs', 65, 'cookie-jars', 'Chocolate cookies in a jar.', { alt: 'Jars of cookies' }),
    P('oatmeal', 'jars', 'Oatmeal Raisin Cookies', 'about 20 pcs', 65, 'cookie-jars', 'Oatmeal raisin cookies in a jar.', { alt: 'Jars of cookies' }),
    P('krinkles', 'jars', 'Krinkles', 'about 22 pcs', 65, 'cookie-jars', 'Chocolate crinkles in powdered sugar.', { alt: 'Jars of cookies' }),
    P('biscotti', 'jars', 'Biscotti', 'about 15 pcs', 150, 'cookie-jars', 'Twice-baked almond biscotti.', { alt: 'Jars of cookies' }),

    // Coffee
    ...([['black', 'Black'], ['vanilla', 'Vanilla Latte'], ['cappuccino', 'Cappuccino'], ['hazelnut', 'Hazelnut Latte'], ['vietnamese', 'Vietnamese Coffee'], ['spanish-coffee', 'Spanish Coffee'], ['caramel', 'Caramel Macchiato']] as const)
      .map(([id, name]) => P('coffee-' + id, 'coffee', name, '16, 22 or 32 oz', 40, 'coffee-and-pandesal', 'Hot or iced, made to order at the counter.', { variants: V(['16', '16 oz', 40], ['22', '22 oz', 55], ['32', '32 oz', 75]), tags: id === 'spanish-coffee' ? ['bestseller'] : undefined, alt: 'An iced Spanish latte and a hot black coffee' })),
  ];
}
