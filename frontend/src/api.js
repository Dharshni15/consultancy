import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5001'

export const api = axios.create({ baseURL: `${API_BASE}/api` })

// Role header management (used by legacy role guards on backend)
let currentRole = ''
api.defaults.headers.common['x-role'] = currentRole
export const setRole = (role) => {
  currentRole = role || ''
  api.defaults.headers.common['x-role'] = currentRole
}

// Products
export const createProduct = (data) => api.post('/products', data).then(r => r.data)
export const listProducts = (params) => api.get('/products', { params }).then(r => r.data)
export const lookupProduct = (code) => api.get(`/products/lookup/by-code/${encodeURIComponent(code)}`).then(r => r.data)
export const updateProduct = (id, data) => api.put(`/products/${id}`, data).then(r => r.data)

// Stock utils
export const listLowStock = (params) => api.get('/products/utils/low-stock', { params }).then(r => r.data)

// Export products as Excel (returns Blob)
export const exportProductsExcel = async (params) => {
  const res = await api.get('/products/export', { params, responseType: 'blob' })
  return res.data // Blob
}

// Customers
export const createCustomer = (data) => api.post('/customers', data).then(r => r.data)
export const listCustomers = (params) => api.get('/customers', { params }).then(r => r.data)
export const getCustomer = (id) => api.get(`/customers/${id}`).then(r => r.data)
export const listTopCustomers = (params) => api.get('/customers/utils/top', { params }).then(r => r.data)

// Invoices
export const createInvoice = (data) => api.post('/invoices', data).then(r => r.data)
export const listInvoices = (params) => api.get('/invoices', { params }).then(r => r.data)
export const getInvoice = (id) => api.get(`/invoices/${id}`).then(r => r.data)

// Online Orders
export const createOnlineOrder = (data) => api.post('/online-orders', data).then(r => r.data)
export const listOnlineOrders = (params) => api.get('/online-orders', { params }).then(r => r.data)
export const updateOnlineOrderStatus = (id, status) => api.put(`/online-orders/${id}/status`, { status }).then(r => r.data)

// Favorites
export const listFavorites = () => api.get('/favorites').then(r => r.data)
export const toggleFavorite = (productId) => api.post(`/favorites/${productId}`).then(r => r.data)

// Reports
export const generateSalesSummary = (data) => api.post('/reports/sales-summary', data).then(r => r.data)
export const listReports = (params) => api.get('/reports', { params }).then(r => r.data)
export const downloadReportUrl = (id) => `${API_BASE}/api/reports/${id}/download`
