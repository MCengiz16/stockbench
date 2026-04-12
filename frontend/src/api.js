const BASE = '/api';

async function request(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  delete: (path) => request('DELETE', path),

  // Dashboard
  getDashboard: () => api.get('/dashboard'),

  // Parts
  getParts: (params = {}) => api.get('/parts' + toQuery(params)),
  getPart: (id) => api.get(`/parts/${id}`),
  createPart: (data) => api.post('/parts', data),
  updatePart: (id, data) => api.put(`/parts/${id}`, data),
  deletePart: (id) => api.delete(`/parts/${id}`),

  // Products
  getProducts: (params = {}) => api.get('/products' + toQuery(params)),
  getProduct: (id) => api.get(`/products/${id}`),
  createProduct: (data) => api.post('/products', data),
  updateProduct: (id, data) => api.put(`/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/products/${id}`),

  // BOMs
  getBoms: () => api.get('/boms'),
  getBom: (id) => api.get(`/boms/${id}`),
  createBom: (data) => api.post('/boms', data),
  updateBom: (id, data) => api.put(`/boms/${id}`, data),
  deleteBom: (id) => api.delete(`/boms/${id}`),

  // Orders (manual sales entry)
  getOrders: (params = {}) => api.get('/orders' + toQuery(params)),
  createOrder: (data) => api.post('/orders', data),
  deleteOrder: (id) => api.delete(`/orders/${id}`),

  // Builds
  getBuilds: () => api.get('/builds'),
  createBuild: (data) => api.post('/builds', data),
  deleteBuild: (id) => api.delete(`/builds/${id}`),

  // Supplies
  getSupplies: (params = {}) => api.get('/supplies' + toQuery(params)),
  createSupply: (data) => api.post('/supplies', data),
  updateSupply: (id, data) => api.put(`/supplies/${id}`, data),
  deleteSupply: (id) => api.delete(`/supplies/${id}`),
};

function toQuery(params) {
  const q = new URLSearchParams(params).toString();
  return q ? `?${q}` : '';
}
