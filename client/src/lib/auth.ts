import { apiRequest } from "./queryClient";

export interface User {
  id: string;
  username: string;
  email: string;
  role: "student" | "counselor" | "administrator";
  firstName: string;
  lastName: string;
  isActive: boolean;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: "student" | "counselor" | "administrator";
}

export interface AuthResponse {
  user: User;
  token: string;
}

export class AuthService {
  private static TOKEN_KEY = "token";

  static async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiRequest("POST", "/api/auth/login", credentials);
    const data = await response.json();
    
    if (data.token) {
      localStorage.setItem(this.TOKEN_KEY, data.token);
    }
    
    return data;
  }

  static async register(userData: RegisterData): Promise<AuthResponse> {
    const response = await apiRequest("POST", "/api/auth/register", userData);
    const data = await response.json();
    
    if (data.token) {
      localStorage.setItem(this.TOKEN_KEY, data.token);
    }
    
    return data;
  }

  static async getCurrentUser(): Promise<User | null> {
    try {
      const token = this.getToken();
      if (!token) return null;

      const response = await apiRequest("GET", "/api/auth/me");
      return await response.json();
    } catch (error) {
      this.removeToken();
      return null;
    }
  }

  static logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  static getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  static removeToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  static isAuthenticated(): boolean {
    return !!this.getToken();
  }

  static hasRole(userRole: string, requiredRoles: string[]): boolean {
    return requiredRoles.includes(userRole);
  }
}

// Update the queryClient to include Authorization header
export function getAuthHeaders(): Record<string, string> {
  const token = AuthService.getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
