import axios from 'axios'

export const TOKEN_KEY = 'raha_admin_token'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let onUnauthorized = null
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && onUnauthorized) {
      onUnauthorized()
    }
    return Promise.reject(error)
  },
)

// Auth & System
export const loginAdmin = (email, password) =>
  api.post('/admin/login', { email, password }).then((res) => res.data)

export const getAdminMe = () => api.get('/admin/me').then((res) => res.data)

export const getHealth = () => api.get('/health').then((res) => res.data)

// Dashboard & Analytics
export const getStats = () => api.get('/admin/stats').then((res) => res.data)

export const getAnalytics = (params = {}) =>
  api.get('/admin/analytics', { params }).then((res) => res.data)

// Products CRUD
export const getAdminProducts = (params = {}) =>
  api.get('/admin/products', { params }).then((res) => res.data)

export const createProduct = (payload) =>
  api.post('/admin/products', payload).then((res) => res.data)

export const updateProduct = (id, payload) =>
  api.put(`/admin/products/${encodeURIComponent(id)}`, payload).then((res) => res.data)

export const toggleProductField = (id, field) =>
  api.patch(`/admin/products/${encodeURIComponent(id)}/toggle`, { field }).then((res) => res.data)

export const deleteProduct = (id) =>
  api.delete(`/admin/products/${encodeURIComponent(id)}`).then((res) => res.data)

export const uploadProductImage = (file) => {
  const formData = new FormData()
  formData.append('image', file)
  return api
    .post('/admin/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((res) => res.data)
}

// Subscribers / Customers
export const getSubscribers = () => api.get('/admin/subscribers').then((res) => res.data)

export const deleteSubscriber = (id) =>
  api.delete(`/admin/subscribers/${encodeURIComponent(id)}`).then((res) => res.data)

// Future MongoDB + Express module endpoints (ready for backend integration)
export const getOrders = (params = {}) => api.get('/admin/orders', { params }).then((res) => res.data)
export const updateOrderStatus = (id, status) =>
  api.patch(`/admin/orders/${encodeURIComponent(id)}`, { status }).then((res) => res.data)
export const getCustomers = (params = {}) => api.get('/admin/customers', { params }).then((res) => res.data)
export const getPayments = (params = {}) => api.get('/admin/payments', { params }).then((res) => res.data)
export const getCoupons = () => api.get('/admin/coupons').then((res) => res.data)

// Review & Rating Moderation APIs
export const getAdminReviews = (params = {}) =>
  api.get('/reviews/admin', { params }).then((res) => res.data)

export const getAdminReviewById = (id) =>
  api.get(`/reviews/admin/${encodeURIComponent(id)}`).then((res) => res.data)

export const updateAdminReviewStatus = (id, status) =>
  api.patch(`/reviews/admin/${encodeURIComponent(id)}/status`, { status }).then((res) => res.data)

export const deleteAdminReview = (id) =>
  api.delete(`/reviews/admin/${encodeURIComponent(id)}`).then((res) => res.data)

export const replyAdminReview = (id, reply) =>
  api.post(`/reviews/admin/${encodeURIComponent(id)}/reply`, { reply }).then((res) => res.data)

export const getWebsiteContent = () => api.get('/admin/content').then((res) => res.data)
export const updateWebsiteContent = (payload) => api.put('/admin/content', payload).then((res) => res.data)
export const getSettings = () => api.get('/admin/settings').then((res) => res.data)
export const updateSettings = (payload) => api.put('/admin/settings', payload).then((res) => res.data)

// Hero Slider Management APIs
export const getAdminHeroSlides = () => api.get('/hero-slides/admin').then((res) => res.data)

export const getHeroSlideById = (id) =>
  api.get(`/hero-slides/${encodeURIComponent(id)}`).then((res) => res.data)

export const createHeroSlide = (payload) =>
  api.post('/hero-slides', payload).then((res) => res.data)

export const updateHeroSlide = (id, payload) =>
  api.put(`/hero-slides/${encodeURIComponent(id)}`, payload).then((res) => res.data)

export const deleteHeroSlide = (id) =>
  api.delete(`/hero-slides/${encodeURIComponent(id)}`).then((res) => res.data)

export const updateHeroSlideStatus = (id, payload) =>
  api.patch(`/hero-slides/${encodeURIComponent(id)}/status`, payload).then((res) => res.data)

export const reorderHeroSlides = (orderedIds) =>
  api.patch('/hero-slides/reorder', { orderedIds }).then((res) => res.data)

export const uploadHeroSlideImage = (file, onProgress) => {
  const formData = new FormData()
  formData.append('image', file)
  return api
    .post('/hero-slides/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (evt) => {
        if (onProgress && evt.total) {
          onProgress(Math.round((evt.loaded * 100) / evt.total))
        }
      },
    })
    .then((res) => res.data)
}

export default api
