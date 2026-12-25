// Temporary food photographs – replace `image` with the original product photos once uploaded.
export const products = [
  {
    id: 'raha-desi-raab',
    name: 'RAHA DESI Raab',
    hindiName: 'राहा देशी राब',
    weight: '1 KG',
    price: 199,
    image: '/images/raab.png',
    description: 'परंपरागत राब का खास स्वाद, अब आपके घर तक। Slow-cooked the traditional way for a rich, deep sweetness.',
  },
  {
    id: 'raha-desi-normal-gud',
    name: 'RAHA DESI Normal Gud',
    hindiName: 'राहा देशी गुड़',
    weight: '500 G',
    price: 299,
    image: '/images/normal-gud.png',
    description: 'शुद्ध देसी गुड़ – रोज़ की मिठास का पारंपरिक साथी। Classic desi jaggery for everyday cooking and after-meal sweetness.',
  },
  {
    id: 'raha-desi-dry-fruits-gud',
    name: 'RAHA DESI Dry Fruits Gud',
    hindiName: 'राहा देशी ड्राई फ्रूट्स गुड़',
    weight: '500 G',
    price: 299,
    image: '/images/dryfruit-gud.png',
    description: 'देसी गुड़ और ड्राई फ्रूट्स का शानदार मेल। Jaggery studded with almonds, cashews, pistachios and raisins.',
  },
]

export const getProduct = (id) => products.find((product) => product.id === id)

export const formatPrice = (value) => `₹${value.toLocaleString('en-IN')}`
