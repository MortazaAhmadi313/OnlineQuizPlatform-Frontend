import api from './api'

export const createAttempt = async (quizId) => {
  const response = await api.post('/attempts', {
    quiz_id: quizId,
  })

  return response.data
}

export const getAttempt = async (id) => {
  const response = await api.get(`/attempts/${id}`)
  return response.data
}

export const getAttempts = async (params = {}) => {
  const response = await api.get('/attempts', {
    params: {
      per_page: 100,
      ...params,
    },
  })

  return response.data
}

export const submitAttempt = async (id) => {
  const response = await api.post(`/attempts/${id}/submit`)
  return response.data
}