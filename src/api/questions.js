import axiosClient from './axiosClient'

export const questionsApi = {
  getByQuiz: (quizId) => axiosClient.get(`/questions/quiz/${quizId}`).then((r) => r.data),
  getById: (id) => axiosClient.get(`/questions/${id}`).then((r) => r.data),
  add: (quizId, dto) => axiosClient.post(`/questions/quiz/${quizId}`, dto).then((r) => r.data),
  bulkAdd: (quizId, dtos) =>
    axiosClient.post(`/questions/quiz/${quizId}/bulk`, dtos).then((r) => r.data),
  update: (id, dto) => axiosClient.put(`/questions/${id}`, dto).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/questions/${id}`).then((r) => r.data),
}
