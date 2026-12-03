  import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';

  


  
  export const tokenManager = {
    getToken: (): string | null => {
      return localStorage.getItem('authToken');
    },
    
    setToken: (token: string): void => {
      localStorage.setItem('authToken', token);
    },
    
    removeToken: (): void => {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
    },
     getRefreshToken: (): string | null => localStorage.getItem('refreshToken'),
  setRefreshToken: (token: string) => localStorage.setItem('refreshToken', token),
  removeRefreshToken: () => localStorage.removeItem('refreshToken'),
    isTokenValid: (): boolean => {
      const token = tokenManager.getToken();
      if (!token) return false;

      
      if (token.includes('.')) {
        try {
          const base64Url = token.split('.')[1];
          if (!base64Url) return true; 

          
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
          const json = atob(padded);
          const payload = JSON.parse(json);

          const currentTimeSeconds = Date.now() / 1000;
          
          if (typeof payload.exp === 'number') {
            return payload.exp > currentTimeSeconds;
          }
          return true;
        } catch {
          
          return true;
        }
      }

      
      return true;
    },

    clearAuthData: (): void => {
      tokenManager.removeToken();
      
      localStorage.removeItem('user');
      localStorage.removeItem('authToken');
      tokenManager.removeRefreshToken();
    }
  };
  const apiClient: AxiosInstance = axios.create({
    baseURL: import.meta.env.VITE_BASE_URL || '/api/v1/',
    timeout: 1000000, 
  });
  const token = tokenManager.getToken();
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }


  
  apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      
      const isAuthLoginRequest = config.url?.includes('/auth/login') ||
                                config.url?.includes('auth/login') ||
                                (config.baseURL?.includes('auth') && config.url?.includes('login'));

      if (!isAuthLoginRequest) {
        const token = tokenManager.getToken();
        if (token) {
          config.headers = config.headers || {};
          config.headers.Authorization = `Bearer ${token}`;
          console.log('API Client: Added Authorization header for request to:', config.url);
          console.log('API Client: Token preview:', token.substring(0, 20) + '...');
        } else {
          console.log('API Client: No token available for request to:', config.url);
        }
      } else {
        console.log('API Client: Skipping Authorization header for auth/login request:', config.url);
      }

      return config;
    },
    (error) => {
      console.error('API Client: Request interceptor error:', error);
      return Promise.reject(error);
    }
  );

apiClient.interceptors.response.use(
  (response) => {
    
    const authHeader = response.headers?.['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const newToken = authHeader.substring(7);
      tokenManager.setToken(newToken);
      console.log('Token renewed via sliding expiration');
    }
    
    return response;
  },

  (error) => {
    return Promise.reject(error);
  }
);

  export default apiClient;
