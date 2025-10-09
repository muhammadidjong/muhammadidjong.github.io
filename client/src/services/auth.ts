import api from './api';

export interface User {
  id: string;
  employeeId: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
  department: string;
  position: string;
  phone: string;
  address: string;
  profilePicture?: string;
  lastLogin?: string;
  permissions?: Array<{
    module: string;
    actions: string[];
  }>;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  employeeId: string;
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: string;
  department: string;
  position: string;
  phone: string;
  address: string;
  dateOfBirth: string;
  hireDate: string;
  salary: number;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  getCurrentUser: async (): Promise<{ user: User }> => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  updateProfile: async (data: Partial<User>): Promise<{ message: string; user: User }> => {
    const response = await api.put('/auth/profile', data);
    return response.data;
  },

  changePassword: async (data: { currentPassword: string; newPassword: string }): Promise<{ message: string }> => {
    const response = await api.put('/auth/change-password', data);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};