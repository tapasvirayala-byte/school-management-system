const API_BASE = '/api';

export const getAuthToken = () => localStorage.getItem('edu_token');
export const setAuthToken = (token) => localStorage.setItem('edu_token', token);
export const removeAuthToken = () => localStorage.removeItem('edu_token');

export async function apiRequest(endpoint, method = 'GET', data = null) {
  const token = getAuthToken();

  const headers = {
    'Content-Type': 'application/json'
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const options = {
    method,
    headers
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, options);
    const result = await response.json().catch(() => ({}));

    if (response.status === 401 || response.status === 403) {
      if (!token && endpoint !== '/auth/login' && endpoint !== '/auth/register') {
        throw new Error('Authentication required. Token missing. Please log in again.');
      }
      throw new Error(result.message || 'Session expired or unauthorized. Please log in again.');
    }

    if (!response.ok) {
      throw new Error(result.message || 'API request failed');
    }

    return result;
  } catch (error) {
    console.error(`API Error on ${endpoint}:`, error.message);
    throw error;
  }
}
