import api from '../api/axios';

export const activityService = {
  list: (limit = 8) => api.get('/activities', { params: { limit } }).then((r) => r.data.activities),
};
