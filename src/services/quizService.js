import api from './api'

// Get quizzes with search, filters, sorting and pagination
export const getQuizzes = async (params = {}) => {
  const response = await api.get('/quizzes', { params })
  return response.data
}

// Get a single quiz
export const getQuiz = async (id) => {
  const response = await api.get(`/quizzes/${id}`)
  return response.data
}

// Create a quiz
export const createQuiz = async (data) => {
  const response = await api.post('/quizzes', data)
  return response.data
}

// Update a quiz
export const updateQuiz = async (id, data) => {
  const response = await api.put(`/quizzes/${id}`, data)
  return response.data
}

// Delete a quiz
export const deleteQuiz = async (id) => {
  const response = await api.delete(`/quizzes/${id}`)
  return response.data
}