import axiosClient from './axiosClient'

export const quizzesApi = {
  getActive: () => axiosClient.get('/quizzes').then((r) => r.data),
  getAllIncludingInactive: () => axiosClient.get('/quizzes/all').then((r) => r.data),
  getMine: () => axiosClient.get('/quizzes/my').then((r) => r.data),
  search: (keyword) =>
    axiosClient.get('/quizzes/search', { params: { keyword } }).then((r) => r.data),
  getById: (id) => axiosClient.get(`/quizzes/${id}`).then((r) => r.data),
  create: (dto) => axiosClient.post('/quizzes', dto).then((r) => r.data),
  update: (id, dto) => axiosClient.put(`/quizzes/${id}`, dto).then((r) => r.data),
  toggleActive: (id) => axiosClient.patch(`/quizzes/${id}/toggle`).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/quizzes/${id}`).then((r) => r.data),
}
