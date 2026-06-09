import api from './api';

export const aspiranteService = {
  // Admin
  getAll: async () => {
    const { data } = await api.get('/aspirantes');
    return data;
  },

  getByConvocatoria: async (convocatoriaId) => {
    const { data } = await api.get(`/aspirantes/convocatoria/${convocatoriaId}`);
    return data;
  },

  getRanking: async (convocatoriaId) => {
    const { data } = await api.get(`/aspirantes/ranking/${convocatoriaId}`);
    return data;
  },

  getStats: async () => {
    const { data } = await api.get('/aspirantes/stats');
    return data;
  },

  updateStatus: async (postulacionId, estado) => {
    const { data } = await api.put(`/aspirantes/${postulacionId}/estado`, { estado });
    return data;
  },

  reAnalyze: async (postulacionId) => {
    const { data } = await api.post(`/aspirantes/${postulacionId}/re-analizar`);
    return data;
  },

  exportRanking: async (convocatoriaId) => {
    const { data } = await api.get(`/aspirantes/export/${convocatoriaId}`, {
      responseType: 'blob',
    });
    return data;
  },

  // Aspirante
  getMyApplications: async () => {
    const { data } = await api.get('/aspirantes/mis-postulaciones');
    return data;
  },

  getApplicationById: async (id) => {
    const { data } = await api.get(`/aspirantes/${id}`);
    return data;
  },

  postular: async (convocatoriaId) => {
    const { data } = await api.post(`/aspirantes/postular?convocatoriaId=${convocatoriaId}`);
    return data;
  },

  uploadCv: async (postulacionId, file, onProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post(`/aspirantes/${postulacionId}/upload-cv`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100));
      },
    });
    return data;
  },

  updateExtractedData: async (postulacionId, payload) => {
    const { data } = await api.put(`/aspirantes/${postulacionId}/datos`, payload);
    return data;
  },

  submitApplication: async (postulacionId) => {
    const { data } = await api.post(`/aspirantes/${postulacionId}/enviar`);
    return data;
  },
};
