(() => {
  const isLocal =
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === 'localhost';

  // Local Express backend runs on :5000 while Live Server runs on :5500
  window.API_BASE = isLocal
    ? 'http://localhost:5000/api'
    : 'https://your-backend-domain.example.com/api';

  window.apiFetch = async function apiFetch(endpoint, options = {}) {
    const token = localStorage.getItem('matchpoint_token');
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${window.API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Request failed (${res.status})`);
    }
    return data;
  };
})();
