import api from './api'

// Get categories with search, sorting and pagination
export const getCategories = async (params = {}) => {
  const response = await api.get('/categories', { params })
  return response.data
}

// Create a new category
export const createCategory = async (data) => {
  const response = await api.post('/categories', data)
  return response.data
}

// Update an existing category
export const updateCategory = async (id, data) => {
  const response = await api.put(`/categories/${id}`, data)
  return response.data
}

// Delete a category
export const deleteCategory = async (id) => {
  const response = await api.delete(`/categories/${id}`)
  return response.data
}