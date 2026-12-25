import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProducts as fetchProducts } from '../services/api.js'
import { products as fallbackProducts } from '../data/products.js'

const ShopContext = createContext(null)

const CART_STORAGE_KEY = 'raha_desi_cart'
const PROFILE_STORAGE_KEY = 'raha_desi_profile'
const ORDERS_STORAGE_KEY = 'raha_desi_orders'

export const DEFAULT_PROFILE = {
  fullName: 'Aarav Sharma',
  email: 'aarav.sharma@example.com',
  phone: '+91 98765 43210',
  altPhone: '',
  dob: '',
  address: '42, Heritage Lane, Gomti Nagar',
  landmark: 'Near Central Park',
  city: 'Lucknow',
  state: 'Uttar Pradesh',
  pincode: '226010',
  deliveryNotes: 'Deliver between 10 AM and 6 PM',
  preferredPayment: 'Cash on Delivery (COD)',
  preferredLanguage: 'Hindi + English',
  whatsappUpdates: true,
  orderNotifications: true,
  offerNotifications: true,
  newLaunchNotifications: false,
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function ShopProvider({ children }) {
  const navigate = useNavigate()
  const [products, setProducts] = useState(fallbackProducts)
  const [productsLoading, setProductsLoading] = useState(true)
  const [cart, setCart] = useState(() => readStorage(CART_STORAGE_KEY, []))
  const [profile, setProfile] = useState(() => ({
    ...DEFAULT_PROFILE,
    ...readStorage(PROFILE_STORAGE_KEY, {}),
  }))
  const [orders, setOrders] = useState(() => readStorage(ORDERS_STORAGE_KEY, []))
  const [isSearchOpen, setSearchOpen] = useState(false)
  const [profileSection, setProfileSection] = useState(null)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef()

  const refreshProducts = useCallback(async () => {
    try {
      setProductsLoading(true)
      const data = await fetchProducts()
      if (Array.isArray(data)) {
        setProducts(
          data.map((item) => ({
            ...item,
            id: item.id || item.slug || item._id,
          })),
        )
      }
    } catch {
      // Keep fallback products when backend is unreachable
    } finally {
      setProductsLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshProducts()
  }, [refreshProducts])

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
    } catch {
      // Ignore storage quota errors
    }
  }, [cart])

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile))
    } catch {
      // Ignore storage quota errors
    }
  }, [profile])

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders))
    } catch {
      // Ignore storage quota errors
    }
  }, [orders])

  const getProduct = useCallback(
    (id) => products.find((product) => product.id === id || product.slug === id || product._id === id),
    [products],
  )

  const notify = useCallback((message) => {
    clearTimeout(toastTimer.current)
    setToast({ message, id: Date.now() })
    toastTimer.current = setTimeout(() => setToast(null), 2800)
  }, [])

  const addToCart = useCallback(
    (productId, quantity = 1, { silent = false } = {}) => {
      const product = getProduct(productId)
      if (!product) return
      setCart((items) => {
        const existing = items.find((item) => item.id === product.id)
        if (existing) {
          return items.map((item) =>
            item.id === product.id ? { ...item, quantity: Math.min(item.quantity + quantity, 20) } : item,
          )
        }
        return [...items, { id: product.id, quantity }]
      })
      if (!silent) notify(`${product.name} added to cart`)
    },
    [getProduct, notify],
  )

  const buyNow = useCallback(
    (productId, quantity = 1) => {
      addToCart(productId, quantity, { silent: true })
      navigate('/cart')
    },
    [addToCart, navigate],
  )

  const openProduct = useCallback(
    (productId) => {
      navigate(`/products/${encodeURIComponent(productId)}`)
    },
    [navigate],
  )

  const updateQuantity = useCallback((productId, quantity) => {
    setCart((items) =>
      quantity <= 0
        ? items.filter((item) => item.id !== productId)
        : items.map((item) => (item.id === productId ? { ...item, quantity: Math.min(quantity, 20) } : item)),
    )
  }, [])

  const clearCart = useCallback(() => {
    setCart([])
  }, [])

  const updateProfile = useCallback(
    (nextValues) => {
      setProfile((prev) => ({ ...prev, ...nextValues }))
      notify('Profile details updated successfully')
    },
    [notify],
  )

  const cartItems = useMemo(
    () => cart.map((item) => ({ ...getProduct(item.id), quantity: item.quantity })).filter((item) => item.name),
    [cart, getProduct],
  )
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const deliveryFee = subtotal === 0 || subtotal >= 499 ? 0 : 49
  const totalAmount = subtotal + deliveryFee

  const placeOrder = useCallback(() => {
    if (!cartItems.length) return null
    const order = {
      id: `RD-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
      paymentMethod: profile.preferredPayment,
      address: `${profile.address}, ${profile.city}, ${profile.state} - ${profile.pincode}`,
      items: cartItems.map((item) => ({
        id: item.id,
        name: item.name,
        weight: item.weight,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      })),
      subtotal,
      deliveryFee,
      total: totalAmount,
    }
    setOrders((prev) => [order, ...prev])
    setCart([])
    notify(`Order ${order.id} placed! धन्यवाद`)
    return order
  }, [cartItems, deliveryFee, notify, profile, subtotal, totalAmount])

  const value = {
    products,
    productsLoading,
    refreshProducts,
    getProduct,
    cartItems,
    cartCount,
    subtotal,
    deliveryFee,
    totalAmount,
    addToCart,
    buyNow,
    updateQuantity,
    clearCart,
    profile,
    updateProfile,
    orders,
    placeOrder,
    isSearchOpen,
    setSearchOpen,
    profileSection,
    setProfileSection,
    openQuickView: openProduct,
    toast,
    notify,
  }

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  const context = useContext(ShopContext)
  if (!context) throw new Error('useShop must be used inside ShopProvider')
  return context
}
