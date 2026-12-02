import api from './api'

// Get questions for a specific quiz
export const getQuestions = async (params = {}) => {
  const response = await api.get('/questions', { params })
  return response.data
}

// Get a single question
export const getQuestion = async (id) => {
  const response = await api.get(`/questions/${id}`)
  return response.data
}

// Create a question
export const createQuestion = async (data) => {
  const response = await api.post('/questions', data)
  return response.data
}

// Update a question
export const updateQuestion = async (id, data) => {
  const response = await api.put(`/questions/${id}`, data)
  return response.data
}

// Delete a question
export const deleteQuestion = async (id) => {
  const response = await api.delete(`/questions/${id}`)
  return response.data
}