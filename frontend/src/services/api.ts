const API_BASE = 'http://localhost:5001/api/v1';

async function request(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
    },
  });

  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (!window.location.pathname.includes('/login')) {
      window.location.href = '/login';
    }
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export const api = {
  // Auth
  login: (body: any) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body: any) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),
  createUser: (body: any) => request('/auth/users', { method: 'POST', body: JSON.stringify(body) }),

  // Dashboard
  getMetrics: () => request('/dashboard/metrics'),
  getCharts: () => request('/dashboard/charts'),

  // Sales
  getSales: (page = 1, limit = 10) => request(`/sales?page=${page}&limit=${limit}`),
  createSale: (body: any) => request('/sales', { method: 'POST', body: JSON.stringify(body) }),
  getSalesReports: (period: string) => request(`/sales/reports?period=${period}`),

  // Inventory
  getInventory: () => request('/inventory'),
  createInventory: (body: any) => request('/inventory', { method: 'POST', body: JSON.stringify(body) }),
  createInventoryTransaction: (body: any) => request('/inventory/transaction', { method: 'POST', body: JSON.stringify(body) }),
  getLowStock: () => request('/inventory/low-stock'),

  // Recipes & Profitability
  getRecipes: () => request('/recipes'),
  createProduct: (body: any) => request('/recipes/product', { method: 'POST', body: JSON.stringify(body) }),
  saveRecipe: (body: any) => request('/recipes', { method: 'POST', body: JSON.stringify(body) }),
  getProfitability: () => request('/recipes/profitability'),

  // Expenses
  getExpenses: () => request('/expenses'),
  createExpense: (body: any) => request('/expenses', { method: 'POST', body: JSON.stringify(body) }),

  // Employees & Payroll
  getEmployees: () => request('/employees'),
  createEmployee: (body: any) => request('/employees', { method: 'POST', body: JSON.stringify(body) }),
  logAttendance: (body: any) => request('/employees/attendance', { method: 'POST', body: JSON.stringify(body) }),
  paySalary: (body: any) => request('/employees/salary', { method: 'POST', body: JSON.stringify(body) }),

  // Customer Credit (Udhaar)
  getCustomers: () => request('/customers'),
  getCredits: () => request('/customers'),
  createCredit: (body: any) => request('/customers', { method: 'POST', body: JSON.stringify(body) }),
  getCreditTransactions: () => request('/customers/transactions'),
  repayCredit: (body: any) => request('/customers/credit/payment', { method: 'POST', body: JSON.stringify(body) }),
  payCustomerCredit: (body: any) => request('/customers/credit/payment', { method: 'POST', body: JSON.stringify(body) }),

  // Vendors
  getVendors: () => request('/vendors'),
  createVendor: (body: any) => request('/vendors', { method: 'POST', body: JSON.stringify(body) }),
  payVendor: (body: any) => request('/vendors/payment', { method: 'POST', body: JSON.stringify(body) }),

  // Production
  getPlans: () => request('/production'),
  createPlan: (body: any) => request('/production', { method: 'POST', body: JSON.stringify(body) }),
  completePlan: (id: string, body: any) => request(`/production/complete/${id}`, { method: 'POST', body: JSON.stringify(body) }),
  getProductionEstimate: (body: any) => request('/production/estimate', { method: 'POST', body: JSON.stringify(body) }),

  // Waste
  getWaste: () => request('/waste'),
  createWaste: (body: any) => request('/waste', { method: 'POST', body: JSON.stringify(body) }),
  getWasteSummary: () => request('/waste/summary'),

  // AI Insights
  getAIForecast: () => request('/ai/forecast'),
  getAIRecommendations: () => request('/ai/recommendations'),
  getAIHealth: () => request('/ai/health'),

  // Branches
  getBranches: () => request('/branches'),
  createBranch: (body: any) => request('/branches', { method: 'POST', body: JSON.stringify(body) }),
  getConsolidated: () => request('/branches/consolidated'),

  // Notifications
  getNotifications: () => request('/notifications'),
  markNotificationRead: (id: string) => request(`/notifications/read/${id}`, { method: 'POST' }),
};
