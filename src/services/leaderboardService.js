import api from './api'

export const getLeaderboards = async (params = {}) => {
  const response = await api.get('/leaderboards', {
    params: {
      per_page: 15,
      sort: 'rank',
      direction: 'asc',
      ...params,
    },
  })

  return response.data
}

export const getLeaderboard = async (id) => {
  const response = await api.get(`/leaderboards/${id}`)
  return response.data
}