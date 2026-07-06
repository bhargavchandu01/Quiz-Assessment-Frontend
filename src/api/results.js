import axiosClient from './axiosClient'

export const resultsApi = {
  start: (quizId) => axiosClient.post(`/results/start/${quizId}`).then((r) => r.data),
  submit: (submission) => axiosClient.post('/results/submit', submission).then((r) => r.data),
  getMine: () => axiosClient.get('/results/my').then((r) => r.data),
  getById: (id) => axiosClient.get(`/results/${id}`).then((r) => r.data),
  getByQuiz: (quizId) => axiosClient.get(`/results/quiz/${quizId}`).then((r) => r.data),
  getLeaderboard: (quizId) =>
    axiosClient.get(`/results/quiz/${quizId}/leaderboard`).then((r) => r.data),
}
