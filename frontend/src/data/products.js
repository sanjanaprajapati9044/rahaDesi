// Temporary food photographs – replace `image` with the original product photos once uploaded.
export const products = [
  {
    id: 'raha-desi-raab',
    slug: 'raha-desi-raab',
    name: 'RAHA DESI Raab',
    hindiName: 'राहा देशी राब',
    category: 'Raab',
    weight: '1 KG',
    price: 199,
    image: '/images/raab.png',
    description: 'परंपरागत राब का खास स्वाद, अब आपके घर तक। Slow-cooked the traditional way for a rich, deep sweetness.',
    featured: true,
  },
  {
    id: 'raha-desi-normal-gud',
    slug: 'raha-desi-normal-gud',
    name: 'RAHA DESI Normal Gud',
    hindiName: 'राहा देशी गुड़',
    category: 'Desi Gud',
    weight: '500 G',
    price: 299,
    image: '/images/normal-gud.png',
    description: 'शुद्ध देसी गुड़ – रोज़ की मिठास का पारंपरिक साथी। Classic desi jaggery for everyday cooking and after-meal sweetness.',
    featured: false,
  },
  {
    id: 'raha-desi-dry-fruits-gud',
    slug: 'raha-desi-dry-fruits-gud',
    name: 'RAHA DESI Dry Fruits Gud',
    hindiName: 'राहा देशी ड्राई फ्रूट्स गुड़',
    category: 'Dry Fruits Gud',
    weight: '500 G',
    price: 299,
    image: '/images/dryfruit-gud.png',
    description: 'देसी गुड़ और ड्राई फ्रूट्स का शानदार मेल। Jaggery studded with almonds, cashews, pistachios and raisins.',
    featured: true,
  },
]

export const categoryDetails = {
  Raab: {
    hindi: 'पारंपरिक राब',
    image: '/images/raab.png',
  },
  'Desi Gud': {
    hindi: 'शुद्ध देसी गुड़',
    image: '/images/normal-gud.png',
  },
  'Dry Fruits Gud': {
    hindi: 'ड्राई फ्रूट्स गुड़',
    image: '/images/dryfruit-gud.png',
  },
  Combo: {
    hindi: 'स्पेशल कॉम्बो',
    image: '/images/hero-jaggery.png',
  },
  'Jaggery Powder': {
    hindi: 'देसी शक्कर',
    image: '/images/normal-gud.png',
  },
}

export const getProduct = (id) => products.find((product) => product.id === id)

export const formatPrice = (value) => `₹${value.toLocaleString('en-IN')}`
