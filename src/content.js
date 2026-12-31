// Everything the bakery is likely to edit lives in this file.

export const asset = (path) => `${import.meta.env.BASE_URL}${path}`;

export const business = {
  name: 'The Galore Company',
  // Leave a field empty and the site hides it.
  // With an email set, the order form opens a ready-written email.
  email: '',
  phone: '',
  instagram: '', // handle without the @
  area: '',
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

export const orderKinds = ['Celebration cake', 'Tiramisu', 'Cupcakes', 'Loaf cakes', 'Cheesecake', 'A mix of things'];
