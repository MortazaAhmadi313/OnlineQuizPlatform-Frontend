import api from './api'

export const createAnswer = async (data) => {
  const response = await api.post('/answers', data)
  return response.data
}

export const updateAnswer = async (id, data) => {
  const response = await api.put(`/answers/${id}`, data)
  return response.data
}

export const getAnswers = async (params = {}) => {
  const response = await api.get('/answers', { params })
  return response.data
}

export const gradeAnswer = async (id, awardedPoints) => {
  const response = await api.patch(`/answers/${id}/grade`, {
    awarded_points: awardedPoints,
  })

  return response.data
}