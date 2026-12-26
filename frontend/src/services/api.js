import axios from 'axios'

export const USER_TOKEN_KEY = 'raha_desi_user_token'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(USER_TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const getProducts = () => api.get('/products').then((res) => res.data)

export const getHeroSlides = () => api.get('/hero-slides').then((res) => res.data)

export const subscribeNewsletter = (email) => api.post('/newsletter', { email }).then((res) => res.data)

export const getAuthConfig = () => api.get('/auth/config').then((res) => res.data)

export const loginCustomer = (payload) => api.post('/auth/login', payload).then((res) => res.data)

export const registerCustomer = (payload) => api.post('/auth/register', payload).then((res) => res.data)

export const googleLoginCustomer = (payload) => api.post('/auth/google', payload).then((res) => res.data)

export const getCurrentUser = () => api.get('/auth/me').then((res) => res.data)

export const updateUserProfile = (payload) => api.put('/auth/profile', payload).then((res) => res.data)

// Product Reviews APIs
export const getProductReviews = (productId, params = {}) =>
  api.get(`/reviews/product/${encodeURIComponent(productId)}`, { params }).then((res) => res.data)

export const submitReview = (payload) => api.post('/reviews', payload).then((res) => res.data)

export const getMyReviews = (params = {}) =>
  api.get('/reviews/my-reviews', { params }).then((res) => res.data)

export const updateMyReview = (id, payload) =>
  api.put(`/reviews/${encodeURIComponent(id)}`, payload).then((res) => res.data)

export const uploadReviewImage = (file) => {
  const formData = new FormData()
  formData.append('image', file)
  return api
    .post('/reviews/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((res) => res.data)
}

export default api
