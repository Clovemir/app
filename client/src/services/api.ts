import axios from 'axios';

// Usar variável de ambiente ou fallback para desenvolvimento
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Interceptor para tratamento de erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      console.error('Timeout na requisição:', error.config?.url);
      const customError = new Error('Tempo de espera esgotado. Verifique se o servidor está rodando.');
      (customError as any).response = { data: { error: customError.message } };
      return Promise.reject(customError);
    }
    if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error') || error.code === 'ENOBUFS') {
      console.error('Erro de rede:', error.config?.url, error.code);
      const customError = new Error('Erro de conexão. Verifique se o servidor backend está rodando na porta 3001.');
      (customError as any).response = { data: { error: customError.message } };
      return Promise.reject(customError);
    }
    return Promise.reject(error);
  }
);

export default api;





