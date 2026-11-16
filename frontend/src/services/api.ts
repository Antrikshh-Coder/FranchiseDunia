const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // Check localStorage token as well for cross-origin or fallback
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('fd_token');
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }
  }

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
    credentials: 'include',
  };

  const response = await fetch(url, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `HTTP Error ${response.status}`);
  }

  return data;
}

export const api = {
  // Auth
  register: (body: any) => request<any>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: any) => request<any>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request<any>('/auth/logout', { method: 'POST' }),
  getMe: () => request<any>('/auth/me'),
  updateProfile: (body: any) => request<any>('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),

  // Stats
  getPublicStats: () => request<any>('/stats'),

  // Franchises
  getFranchises: (params?: Record<string, any>) => {
    const query = new URLSearchParams(params as any).toString();
    return request<any>(`/franchises${query ? `?${query}` : ''}`);
  },
  getFranchiseById: (id: string) => request<any>(`/franchises/${id}`),
  createFranchise: (body: any) => request<any>('/franchises', { method: 'POST', body: JSON.stringify(body) }),
  updateFranchise: (id: string, body: any) => request<any>(`/franchises/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteFranchise: (id: string) => request<any>(`/franchises/${id}`, { method: 'DELETE' }),

  // Business Sales
  getBusinessSales: (params?: Record<string, any>) => {
    const query = new URLSearchParams(params as any).toString();
    return request<any>(`/business-sales${query ? `?${query}` : ''}`);
  },
  getBusinessSaleById: (id: string) => request<any>(`/business-sales/${id}`),
  createBusinessSale: (body: any) => request<any>('/business-sales', { method: 'POST', body: JSON.stringify(body) }),
  updateBusinessSale: (id: string, body: any) => request<any>(`/business-sales/${id}`, { method: 'PUT', body: JSON.stringify(body) }),

  // Partnerships
  getPartnerships: (params?: Record<string, any>) => {
    const query = new URLSearchParams(params as any).toString();
    return request<any>(`/partnerships${query ? `?${query}` : ''}`);
  },
  getPartnershipById: (id: string) => request<any>(`/partnerships/${id}`),
  createPartnership: (body: any) => request<any>('/partnerships', { method: 'POST', body: JSON.stringify(body) }),

  // Events
  getEvents: (params?: Record<string, any>) => {
    const query = new URLSearchParams(params as any).toString();
    return request<any>(`/events${query ? `?${query}` : ''}`);
  },
  getEventById: (id: string) => request<any>(`/events/${id}`),
  createEvent: (body: any) => request<any>('/events', { method: 'POST', body: JSON.stringify(body) }),

  // Brands
  getBrands: (params?: Record<string, any>) => {
    const query = new URLSearchParams(params as any).toString();
    return request<any>(`/brands${query ? `?${query}` : ''}`);
  },
  getBrandBySlug: (slug: string) => request<any>(`/brands/${slug}`),

  // Enquiries
  createEnquiry: (body: any) => request<any>('/enquiries', { method: 'POST', body: JSON.stringify(body) }),
  getMySentEnquiries: () => request<any>('/enquiries/my-sent'),
  getReceivedEnquiries: () => request<any>('/enquiries/received'),
  updateEnquiryStatus: (id: string, status: string, note?: string) =>
    request<any>(`/enquiries/${id}/status`, { method: 'PUT', body: JSON.stringify({ status, note }) }),

  // Saved Listings
  toggleSaveListing: (listingId: string, listingType: string) =>
    request<any>('/saved/toggle', { method: 'POST', body: JSON.stringify({ listingId, listingType }) }),
  getMySavedListings: () => request<any>('/saved/my'),

  // Admin
  getAdminOverview: () => request<any>('/admin/overview'),
  getAdminPending: () => request<any>('/admin/pending'),
  updateAdminApproval: (type: string, id: string, action: string, reason?: string) =>
    request<any>(`/admin/approval/${type}/${id}`, { method: 'PUT', body: JSON.stringify({ action, reason }) }),
  verifyBrand: (id: string, status: string, notes?: string) =>
    request<any>(`/admin/brand-verify/${id}`, { method: 'PUT', body: JSON.stringify({ status, notes }) }),
  getAdminUsers: (params?: Record<string, any>) => {
    const query = new URLSearchParams(params as any).toString();
    return request<any>(`/admin/users${query ? `?${query}` : ''}`);
  },
  toggleUserStatus: (id: string, status: string) =>
    request<any>(`/admin/users/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  getAuditLogs: () => request<any>('/admin/audit-logs'),
};

