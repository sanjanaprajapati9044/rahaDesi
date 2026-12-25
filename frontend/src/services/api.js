import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
})

export const getProducts = () => api.get('/products').then((res) => res.data)

export const subscribeNewsletter = (email) => api.post('/newsletter', { email }).then((res) => res.data)

export default api
