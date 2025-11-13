import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const TOKEN_KEY = 'admin_token';

export const authService = {
  getToken: () => {
    return localStorage.getItem(TOKEN_KEY);
  },

  setToken: (token) => {
    localStorage.setItem(TOKEN_KEY, token);
  },

  removeToken: () => {
    localStorage.removeItem(TOKEN_KEY);
  },

  isAuthenticated: () => {
    return !!authService.getToken();
  },

  login: async (email, password) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/admin/login`, {
        email,
        password,
      });
      
      if (response.data.success && response.data.data.token) {
        authService.setToken(response.data.data.token);
        return {
          success: true,
          message: response.data.message,
          user: response.data.data.user,
        };
      }
      
      return {
        success: false,
        message: response.data.message || 'Login failed.',
      };
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.errors?.email?.[0] ||
        'Login failed. Please try again.';
      return {
        success: false,
        message,
      };
    }
  },

  logout: async () => {
    const token = authService.getToken();
    
    if (token) {
      try {
        await axios.post(
          `${API_BASE_URL}/admin/logout`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      } catch (error) {
        console.error('Logout error:', error);
      }
    }
    
    authService.removeToken();
  },

  getCurrentAdmin: async () => {
    const token = authService.getToken();
    
    if (!token) {
      return null;
    }

    try {
      const response = await axios.get(`${API_BASE_URL}/admin/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (response.data.success) {
        return response.data.data.user;
      }
      
      return null;
    } catch (error) {
      // Token might be invalid, remove it
      authService.removeToken();
      return null;
    }
  },
};

export default authService;

