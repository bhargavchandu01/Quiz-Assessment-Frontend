import axiosClient from './axiosClient'

export const usersApi = {
  getAll: () => axiosClient.get('/users').then((r) => r.data),
  getMe: () => axiosClient.get('/users/me').then((r) => r.data),
  getById: (id) => axiosClient.get(`/users/${id}`).then((r) => r.data),
  getByRole: (role) => axiosClient.get(`/users/role/${role}`).then((r) => r.data),
  updateRole: (id, role) => axiosClient.patch(`/users/${id}/role`, { role }).then((r) => r.data),
  changePassword: (currentPassword, newPassword) =>
    axiosClient
      .post('/users/change-password', { currentPassword, newPassword })
      .then((r) => r.data),
  remove: (id) => axiosClient.delete(`/users/${id}`).then((r) => r.data),
}
