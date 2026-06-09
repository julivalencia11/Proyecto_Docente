import api from './api';

// El backend usa LocalDateTime: convierte "YYYY-MM-DD" → "YYYY-MM-DDTHH:mm:ss"
const toDateTime = (dateStr) => (dateStr ? `${dateStr}T00:00:00` : null);

const preparePayload = (data) => ({
  ...data,
  fechaInicio: toDateTime(data.fechaInicio),
  fechaCierre: toDateTime(data.fechaCierre),
});

export const convocatoriaService = {
  getAll: async () => {
    const response = await api.get('/convocatorias');
    return response.data;
  },

  getActivas: async () => {
    const response = await api.get('/convocatorias/activas');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/convocatorias/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/convocatorias', preparePayload(data));
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/convocatorias/${id}`, preparePayload(data));
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/convocatorias/${id}`);
    return response.data;
  },
};
