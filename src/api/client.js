async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith('/auth/')) {
      window.dispatchEvent(new CustomEvent('rissly:unauthorized'));
    }
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getAuthMe: () => request('/auth/me'),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  updateProfile: (payload) =>
    request('/auth/profile', { method: 'PATCH', body: JSON.stringify(payload) }),
  getUsers: () => request('/users'),
  createUser: (payload) =>
    request('/users', { method: 'POST', body: JSON.stringify(payload) }),
  updateUser: (id, payload) =>
    request(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteUser: (id) => request(`/users/${id}`, { method: 'DELETE' }),

  getOverview: () => request('/overview'),

  createFolder: (name) =>
    request('/folders', { method: 'POST', body: JSON.stringify({ name }) }),
  renameFolder: (id, name) =>
    request(`/folders/${id}`, { method: 'PATCH', body: JSON.stringify({ name }) }),
  deleteFolder: (id) => request(`/folders/${id}`, { method: 'DELETE' }),

  addFeed: (payload) =>
    request('/feeds', { method: 'POST', body: JSON.stringify(payload) }),
  updateFeed: (id, payload) =>
    request(`/feeds/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteFeed: (id) => request(`/feeds/${id}`, { method: 'DELETE' }),
  refreshFeed: (id) => request(`/feeds/${id}/refresh`, { method: 'POST' }),
  refreshAllFeeds: () => request('/feeds/refresh-all', { method: 'POST' }),

  getArticles: (params = {}) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') {
        qs.set(k, String(v));
      }
    }
    return request(`/articles?${qs.toString()}`);
  },
  updateArticle: (id, payload) =>
    request(`/articles/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  fetchFullArticle: (id) =>
    request(`/articles/${id}/fetch-full`, { method: 'POST' }),
  markAllRead: (payload = {}) =>
    request('/articles/mark-all-read', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  addArticleTag: (articleId, payload) =>
    request(`/articles/${articleId}/tags`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  removeArticleTag: (articleId, tagId) =>
    request(`/articles/${articleId}/tags/${tagId}`, { method: 'DELETE' }),

  createTag: (name, color) =>
    request('/tags', { method: 'POST', body: JSON.stringify({ name, color }) }),
  deleteTag: (id) => request(`/tags/${id}`, { method: 'DELETE' }),

  getRules: () => request('/rules'),
  createRule: (payload) =>
    request('/rules', { method: 'POST', body: JSON.stringify(payload) }),
  toggleRule: (id, enabled) =>
    request(`/rules/${id}`, { method: 'PATCH', body: JSON.stringify({ enabled }) }),
  deleteRule: (id) => request(`/rules/${id}`, { method: 'DELETE' }),
  runRules: () => request('/rules/run', { method: 'POST' }),

  importOpml: (xml) =>
    request('/opml/import', { method: 'POST', body: JSON.stringify({ xml }) }),

  updateSettings: (payload) =>
    request('/settings', { method: 'PATCH', body: JSON.stringify(payload) }),

  discover: (params = {}) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') {
        qs.set(k, String(v));
      }
    }
    return request(`/discover?${qs.toString()}`);
  },
  discoverPreview: (url) =>
    request(`/discover/preview?url=${encodeURIComponent(url)}`),
};
