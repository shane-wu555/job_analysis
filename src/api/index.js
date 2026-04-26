import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:5000',
  timeout: 120000,
})

export default {
  getStatus: () => api.get('/api/status'),
  crawl: (data) => api.post('/api/crawl', data),
  clean: () => api.post('/api/clean'),
  analyze: () => api.get('/api/analyze'),
  getChartsData: () => api.get('/api/charts/data'),
}
