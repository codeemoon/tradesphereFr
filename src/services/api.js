const API_BASE_URL = '/api';

export const fetchApi = async (endpoint, options = {}) => {
  const token = localStorage.getItem('accessToken');
  const { responseType, ...fetchOptions } = options;
  const isFormData = typeof FormData !== 'undefined' && fetchOptions.body instanceof FormData;

  const headers = {
    ...(fetchOptions.method && fetchOptions.method !== 'GET' && fetchOptions.method !== 'HEAD' && !isFormData
      ? { 'Content-Type': 'application/json' }
      : {}),
    ...(token && !endpoint.includes('/auth/login') && { Authorization: `Bearer ${token}` }),
    ...fetchOptions.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  // Only auto-logout on 401 if it's explicitly an auth-verification endpoint like /auth/me or /auth/refresh.
  // Do NOT auto-logout on general data endpoints: in Spring Boot, unmapped endpoints forward to
  // /error which returns 401, which would otherwise trigger an immediate logout/reload loop!
  if (response.status === 401) {
    if (token && (endpoint.includes('/auth/me') || endpoint.includes('/auth/refresh'))) {
      console.warn(`[API] 401 on ${endpoint} — session invalid, clearing.`);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      window.location.reload();
      return;
    }
  }

  if (response.ok && responseType === 'blob') {
    return response.blob();
  }

  const responseText = await response.text();
  let data;
  try {
    data = JSON.parse(responseText);
  } catch {
    data = responseText;
  }

  if (!response.ok) {
    const errorMsg =
      (typeof data === 'object' && data !== null ? data.message || Object.values(data)[0] : data) ||
      'An unexpected error occurred';
    throw new Error(errorMsg);
  }

  return data;
};
