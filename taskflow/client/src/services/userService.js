import api from '../api/axios';

export const userService = {
  list: () => api.get('/users').then((r) => r.data.users),
  create: (payload) => api.post('/users', payload).then((r) => r.data.user),
  updateRole: (id, role) => api.patch(`/users/${id}/role`, { role }).then((r) => r.data.user),
  remove: (id) => api.delete(`/users/${id}`).then((r) => r.data),
};
