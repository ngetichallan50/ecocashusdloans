// API Configuration for Frontend
// This file contains the API endpoint configuration and helper functions

// Base API URL - Update this based on your environment
const API_BASE_URL = 'https://ecocashloanswithbackend.vercel.app/api';

// API Helper Functions
const API = {
  // Authentication endpoints
  auth: {
    register: async (userData) => {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData)
      });
      return await response.json();
    },

    login: async (phone, pin) => {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone, pin })
      });
      return await response.json();
    },

    getProfile: async (token) => {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });
      return await response.json();
    },

    updateProfile: async (token, userData) => {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData)
      });
      return await response.json();
    }
  },

  // Loan endpoints
  loans: {
    apply: async (applicationData) => {
      const response = await fetch(`${API_BASE_URL}/loans/apply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(applicationData)
      });
      return await response.json();
    },

    getMyApplications: async (token) => {
      const response = await fetch(`${API_BASE_URL}/loans/my-applications`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });
      return await response.json();
    },

    getApplicationById: async (token, id) => {
      const response = await fetch(`${API_BASE_URL}/loans/${id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });
      return await response.json();
    },

    getAllApplications: async (token, params = {}) => {
      const queryString = new URLSearchParams(params).toString();
      const url = `${API_BASE_URL}/loans${queryString ? '?' + queryString : ''}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });
      return await response.json();
    },

    updateStatus: async (token, id, status, notes) => {
      const response = await fetch(`${API_BASE_URL}/loans/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status, notes })
      });
      return await response.json();
    }
  },

  // OTP endpoints
  otp: {
    generate: async (phone, purpose = 'login') => {
      const response = await fetch(`${API_BASE_URL}/otp/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone, purpose })
      });
      return await response.json();
    },

    verify: async (phone, otp) => {
      const response = await fetch(`${API_BASE_URL}/otp/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone, otp })
      });
      return await response.json();
    }
  },

  // Health check
  health: async () => {
    const response = await fetch(`${API_BASE_URL}/health`);
    return await response.json();
  }
};

// Token management utilities
const TokenManager = {
  setToken: (token) => {
    localStorage.setItem('ecocash_token', token);
  },

  getToken: () => {
    return localStorage.getItem('ecocash_token');
  },

  removeToken: () => {
    localStorage.removeItem('ecocash_token');
  },

  isAuthenticated: () => {
    return !!TokenManager.getToken();
  }
};

// User data utilities
const UserManager = {
  setUser: (user) => {
    localStorage.setItem('ecocash_user', JSON.stringify(user));
  },

  getUser: () => {
    const user = localStorage.getItem('ecocash_user');
    return user ? JSON.parse(user) : null;
  },

  removeUser: () => {
    localStorage.removeItem('ecocash_user');
  },

  logout: () => {
    TokenManager.removeToken();
    UserManager.removeUser();
  }
};

// Export for use in other files
if (typeof window !== 'undefined') {
  window.API = API;
  window.TokenManager = TokenManager;
  window.UserManager = UserManager;
  window.API_BASE_URL = API_BASE_URL;
}
