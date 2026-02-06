import { projectId, publicAnonKey } from '/utils/supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-1491f263`;

async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${publicAnonKey}`,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `API error: ${response.statusText}`);
  }

  return response.json();
}

export const api = {
  // Initialize sample data
  async initData() {
    return fetchAPI('/init-data', { method: 'POST' });
  },

  // Orders
  async getOrders() {
    return fetchAPI('/orders');
  },

  async createOrder(order: any) {
    return fetchAPI('/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    });
  },

  async updateOrder(orderId: string, updates: any) {
    return fetchAPI(`/orders/${orderId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  // Equipment
  async getEquipment() {
    return fetchAPI('/equipment');
  },

  async updateEquipment(equipmentId: string, updates: any) {
    return fetchAPI(`/equipment/${equipmentId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  // Clients
  async getClients() {
    return fetchAPI('/clients');
  },

  // Technicians
  async getTechnicians() {
    return fetchAPI('/technicians');
  },

  // Dashboard stats
  async getStats() {
    return fetchAPI('/stats');
  },
};
