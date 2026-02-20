import axios from 'axios';
import { getConfig } from './config.js';

// Extpose API base URL
function getBaseURL() {
  return getConfig('baseURL') || 'https://api.extpose.com';
}

function getApiKey() {
  const apiKey = getConfig('apiKey');
  if (!apiKey) {
    throw new Error('API key not configured. Run: extpose config set --api-key YOUR_KEY');
  }
  return apiKey;
}

async function request(endpoint, method = 'GET', data = null) {
  const baseURL = getBaseURL();
  const apiKey = getApiKey();

  try {
    const config = {
      method,
      url: `${baseURL}${endpoint}`,
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return response.data;
  } catch (error) {
    if (error.response?.data?.error) {
      throw new Error(`API Error: ${error.response.data.error}`);
    }
    if (error.response?.data?.message) {
      throw new Error(`API Error: ${error.response.data.message}`);
    }
    if (error.response?.status === 401) {
      throw new Error('Authentication failed. Check your API key.');
    }
    if (error.response?.status === 404) {
      throw new Error('Resource not found.');
    }
    throw new Error(`Request failed: ${error.message}`);
  }
}

// ============================================================
// Extensions
// ============================================================

/**
 * Get details for a specific extension
 */
export async function getExtension(extensionId) {
  return await request(`/extensions/${extensionId}`);
}

/**
 * List all extensions
 */
export async function listExtensions() {
  return await request('/extensions');
}

// ============================================================
// Analytics
// ============================================================

/**
 * Get analytics data for an extension
 * @param {string} extensionId - Extension ID
 * @param {object} options - Query options (timeRange, metrics, etc.)
 */
export async function getAnalytics(extensionId, options = {}) {
  const params = new URLSearchParams();
  if (options.timeRange) params.append('timeRange', options.timeRange);
  if (options.startDate) params.append('startDate', options.startDate);
  if (options.endDate) params.append('endDate', options.endDate);
  if (options.metrics) params.append('metrics', options.metrics);

  const query = params.toString();
  const endpoint = `/extensions/${extensionId}/analytics${query ? '?' + query : ''}`;
  return await request(endpoint);
}

// ============================================================
// Performance
// ============================================================

/**
 * Get performance metrics for an extension
 */
export async function getPerformance(extensionId, options = {}) {
  const params = new URLSearchParams();
  if (options.timeRange) params.append('timeRange', options.timeRange);
  if (options.startDate) params.append('startDate', options.startDate);
  if (options.endDate) params.append('endDate', options.endDate);

  const query = params.toString();
  const endpoint = `/extensions/${extensionId}/performance${query ? '?' + query : ''}`;
  return await request(endpoint);
}

// ============================================================
// Reviews
// ============================================================

/**
 * Get reviews for an extension
 */
export async function getReviews(extensionId, options = {}) {
  const params = new URLSearchParams();
  if (options.rating) params.append('rating', options.rating);
  if (options.limit) params.append('limit', options.limit);
  if (options.offset) params.append('offset', options.offset);
  if (options.sortBy) params.append('sortBy', options.sortBy);

  const query = params.toString();
  const endpoint = `/extensions/${extensionId}/reviews${query ? '?' + query : ''}`;
  return await request(endpoint);
}
