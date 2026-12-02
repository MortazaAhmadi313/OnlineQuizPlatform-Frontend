import api from './api'

// Get options
export const getOptions = async (params = {}) => {
  const response = await api.get('/options', { params })
  return response.data
}

// Get a single option
export const getOption = async (id) => {
  const response = await api.get(`/options/${id}`)
  return response.data
}

// Create an option
export const createOption = async (data) => {
  const response = await api.post('/options', data)
  return response.data
}

// Update an option
export const updateOption = async (id, data) => {
  const response = await api.put(`/options/${id}`, data)
  return response.data
}

// Delete an option
export const deleteOption = async (id) => {
  const response = await api.delete(`/options/${id}`)
  return response.data
}