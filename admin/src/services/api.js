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

export const loginAdmin = (email, password) =>
  api.post('/admin/login', { email, password }).then((res) => res.data)

export const getAdminMe = () => api.get('/admin/me').then((res) => res.data)

export const getHealth = () => api.get('/health').then((res) => res.data)

export const getStats = () => api.get('/admin/stats').then((res) => res.data)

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

export const getSubscribers = () => api.get('/admin/subscribers').then((res) => res.data)

export const deleteSubscriber = (id) =>
  api.delete(`/admin/subscribers/${encodeURIComponent(id)}`).then((res) => res.data)

export default api
