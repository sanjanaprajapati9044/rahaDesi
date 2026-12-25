// action types: 'scroll' (to section id), 'buy' (add product + open cart), 'view' (open product quick view)
export const heroSlides = [
  {
    id: 'brand',
    eyebrow: 'Since generations · Pure Desi',
    headline: 'परंपरा का स्वाद, देसी गुड़ की मिठास',
    subtitle: 'RAHA DESI – सेहत आपका संकल्प हमारा',
    description: 'अपनी देसी परंपरा और स्वाद को अपने घर तक लाइए।',
    image: '/images/hero-jaggery.png',
    imageAlt: 'Traditional Indian jaggery in brass bowls on a rustic wooden table',
    actions: [
      { label: 'Shop Now', type: 'scroll', target: 'collection', primary: true },
      { label: 'Explore Products', type: 'scroll', target: 'collection' },
    ],
  },
  {
    id: 'raab',
    eyebrow: 'Signature Product',
    headline: 'देसी स्वाद की असली पहचान',
    subtitle: 'RAHA DESI Raab',
    description: 'परंपरागत राब का खास स्वाद, अब आपके घर तक।',
    productId: 'raha-desi-raab',
    weight: '1 KG',
    price: 199,
    image: '/images/raab.png',
    imageAlt: 'RAHA DESI Raab – golden jaggery syrup in a glass jar',
    actions: [
      { label: 'Buy Now', type: 'buy', target: 'raha-desi-raab', primary: true },
      { label: 'View Product', type: 'view', target: 'raha-desi-raab' },
    ],
  },
  {
    id: 'dry-fruits-gud',
    eyebrow: 'Royal Indulgence',
    headline: 'मिठास में खास, स्वाद में लाजवाब',
    subtitle: 'RAHA DESI Dry Fruits Gud',
    description: 'देसी गुड़ और ड्राई फ्रूट्स का शानदार मेल।',
    productId: 'raha-desi-dry-fruits-gud',
    weight: '500 G',
    price: 299,
    image: '/images/dryfruit-gud.png',
    imageAlt: 'RAHA DESI Dry Fruits Gud with almonds, cashews and pistachios',
    actions: [
      { label: 'Shop Now', type: 'buy', target: 'raha-desi-dry-fruits-gud', primary: true },
      { label: 'Discover More', type: 'view', target: 'raha-desi-dry-fruits-gud' },
    ],
  },
]
