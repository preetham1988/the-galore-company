// Everything the bakery is likely to edit lives in this file.

export const asset = (path) => `${import.meta.env.BASE_URL}${path}`;

export const business = {
  name: 'The ‘Galore Company',
  // Leave a field empty and the site hides it.
  // With an email set, the order form opens a ready-written email.
  email: 'thegalorecompanybakery@gmail.com',
  phone: '',
  instagram: 'thegalorecompany', // handle without the @
  facebook: 'https://www.facebook.com/share/19NcgAwiyU/',
  area: 'Dallas–Fort Worth',
  noticeDays: 2,
  allergens: 'Contains or may contain eggs, nuts, soy, dairy, gluten and peanuts.',
  kitchen: 'This food is made in a home kitchen and is not inspected by the Department of State Health Services or a local health department.',
};

// Real customer reviews only. The section appears once there is at least one:
// { quote: '…', name: '…', occasion: '…' }
export const reviews = [];

export const chapters = [
  ['cakes', 'Cakes'],
  ['tiramisu', 'Tiramisu'],
  ['cupcakes', 'Cupcakes'],
  ['chocolate', 'Chocolate'],
  ['loaves', 'Loaves'],
  ['cheesecake', 'Cheesecake'],
  ['menu', 'Menu'],
  ['chef', 'The chef'],
];

export const showpieces = [
  {
    name: 'Butterflies and roses',
    note: 'Two tiers of rippled pink icing, scattered with pearls.',
    img: 'img/cake-floral.webp', ratio: 1200 / 1058, size: 1.12, ground: [247, 178, 205],
    alt: 'Two-tier pink cake with roses, pearls and gold-edged butterflies',
  },
  {
    name: 'A first birthday',
    note: 'A sky of soft blue and peach, one bear, one candle.',
    img: 'img/cake-bear.webp', ratio: 1200 / 1738, size: 0.78, ground: [168, 206, 232],
    alt: 'Pale blue and peach cake topped with a teddy bear, balloons and a gold number one candle',
  },
  {
    name: 'The ballerina',
    note: 'Blossom, pearls and a crown for a second birthday.',
    img: 'img/cake-ballerina.webp', ratio: 1200 / 1881, size: 0.68, ground: [246, 214, 150],
    alt: 'Two-tier pink birthday cake with a ballerina, blossom, butterflies and a gold crown',
  },
];

export const orderKinds = ['Celebration cake', 'Cupcakes', 'Tiramisu', 'Loaf cakes', 'Cheesecake', 'A mix of things'];
export const occasions = ['Birthday', 'Wedding', 'Baby or bridal shower', 'Anniversary', 'Corporate', 'Other'];

// [name, description, background color]
export const flavors = {
  Cakes: [
    ['Death by cocoa', 'Chocolate sponge layered with Nutella and chocolate buttercream.', '#5b2c22'],
    ['Hazelnut praline', 'Brown butter vanilla sponge layered with crunchy hazelnut praline and roasted hazelnut buttercream.', '#dcae78'],
    ['Lemon blueberry', 'Citrusy vanilla chiffon sponge with blueberries and lemon buttercream.', '#f7df7a'],
    ['Cookies and cream', 'Moist dark chocolate sponge layered with crushed chocolate sandwich cookies and vanilla cream buttercream.', '#d9d5d2'],
    ['The Chocolate Amber', 'Fudgy chocolate sponge layered with whipped caramel and coffee buttercream.', '#e0923a'],
    ['Raspberry dark chocolate', 'Rich cocoa sponge layered with tart raspberry jam and dark chocolate ganache buttercream.', '#d9476b'],
    ['Mango cream', 'Soft vanilla chiffon sponge layered with mango compote and buttercream.', '#fbb84a'],
    ['Pistachio', 'Soft pistachio and vanilla sponge layered with buttercream and crushed pistachios.', '#bfcf8d'],
    ['Biscoff banoffee', 'Soft vanilla sponge layered with Biscoff crumble, fresh bananas and caramel buttercream.', '#e8bf82'],
    ['Strawberry shortcake', 'Light vanilla chiffon sponge layered with fresh strawberry compote and whipped vanilla bean buttercream.', '#f8a9b4'],
  ],
  Cupcakes: [
    ['Chocolate decadence', 'Chocolate sponge with chocolate frosting and a truffle filling.', '#5b2c22'],
    ['Strawberry bliss', 'Vanilla bean sponge with strawberry buttercream and a fresh strawberry jam filling.', '#f8a9b4'],
    ['Nutella noir', 'Vanilla sponge with Nutella buttercream and Nutella fudge filling.', '#a56a45'],
    ['Mocha caramel', 'Fudgy chocolate sponge with espresso buttercream and a salted caramel filling.', '#c99467'],
    ['Dulce delight', 'Brown sugar sponge with dulce de leche buttercream and a ganache filling.', '#e3a766'],
    ['Pistachio crunch', 'Pistachio vanilla sponge with pistachio buttercream and a roasted pistachio praline filling.', '#bfcf8d'],
    ['Lemon lush', 'Lemon zest sponge with cream cheese frosting and a lemon curd filling.', '#f9e57f'],
    ['Vanilla bean dream', 'Classic Madagascar vanilla sponge with silky vanilla buttercream and a pastry cream filling.', '#fbeecb'],
    ['Berry symphony', 'Vanilla blueberry sponge with blueberry frosting.', '#a9b2e3'],
    ['Crimson velvet', 'Cocoa-buttermilk red velvet sponge with tangy cream cheese frosting and a white chocolate ganache filling.', '#c43342'],
  ],
};
