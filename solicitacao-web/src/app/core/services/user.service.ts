import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'ANALYST' | 'CLIENT';
  enabled: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  role: string;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  password?: string;
  role?: string;
  enabled?: boolean;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  email: string;
  name: string;
  role: string;
}

export interface ViaCepResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ibge: string;
  gia: string;
  ddd: string;
  siafi: string;
  erro?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // ============================================
  // AUTHENTICATION (Públicos)
  // ============================================

  /**
   * Login do usuário
   */
  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, request);
  }

  /**
   * Registro de novo usuário (CLIENT)
   */
  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/register`, request);
  }

  /**
   * Criar usuário (ADMIN apenas - via AdminService)
   * @deprecated Usar AdminService.createUser()
   */
  createUserByAdmin(request: CreateUserRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/admin/users`, request);
  }

  // ============================================
  // USER MANAGEMENT (ADMIN)
  // ============================================

  /**
   * Listar todos os usuários
   */
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/admin/users`);
  }

  /**
   * Buscar usuário por ID
   */
  getUser(id: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/admin/users/${id}`);
  }

  /**
   * Atualizar usuário
   */
  updateUser(id: string, request: UpdateUserRequest): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/admin/users/${id}`, request);
  }

  /**
   * Excluir usuário
   */
  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/admin/users/${id}`);
  }

  /**
   * Buscar usuários por role
   */
  getUsersByRole(role: string): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/admin/users?role=${role}`);
  }

  /**
   * Buscar usuários ativos
   */
  getActiveUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/admin/users?enabled=true`);
  }

  // ============================================
  // ANALYST COVERAGE (ADMIN)
  // ============================================

  /**
   * Obter cobertura de estados de um analista
   */
  getAnalystCoverage(userId: string): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/admin/analysts/${userId}/coverage`);
  }

  /**
   * Atualizar cobertura de estados de um analista
   */
  updateAnalystCoverage(userId: string, states: string[]): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/admin/analysts/${userId}/coverage`, { states });
  }

  // ============================================
  // VIA CEP (Público)
  // ============================================

  /**
   * Buscar endereço por CEP usando ViaCEP
   */
  buscarCep(cep: string): Observable<ViaCepResponse> {
    const cepLimpo = cep.replace(/\D/g, '');
    return this.http.get<ViaCepResponse>(`${this.apiUrl}/viacep/${cepLimpo}`);
  }

  /**
   * Buscar endereço por CEP diretamente (fallback)
   */
  buscarCepDireto(cep: string): Observable<ViaCepResponse> {
    const cepLimpo = cep.replace(/\D/g, '');
    return this.http.get<ViaCepResponse>(`https://viacep.com.br/ws/${cepLimpo}/json/`);
  }

  // ============================================
  // UTILITÁRIOS
  // ============================================

  /**
   * Verificar se o usuário está autenticado
   */
  isAuthenticated(): boolean {
    const token = localStorage.getItem('accessToken');
    return !!token && !this.isTokenExpired(token);
  }

  /**
   * Verificar se o token expirou
   */
  isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const exp = payload.exp * 1000;
      return Date.now() >= exp;
    } catch {
      return true;
    }
  }

  /**
   * Obter usuário atual do token
   */
  getCurrentUser(): User | null {
    const token = localStorage.getItem('accessToken');
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        id: payload.sub || payload.userId,
        name: payload.name || '',
        email: payload.email || payload.sub || '',
        role: payload.role || 'CLIENT',
        enabled: true,
        createdAt: payload.iat ? new Date(payload.iat * 1000).toISOString() : new Date().toISOString()
      };
    } catch {
      return null;
    }
  }

  /**
   * Obter role do usuário atual
   */
  getCurrentUserRole(): string | null {
    const user = this.getCurrentUser();
    return user?.role || null;
  }

  /**
   * Verificar se o usuário atual tem uma role específica
   */
  hasRole(role: string): boolean {
    const userRole = this.getCurrentUserRole();
    if (!userRole) return false;

    // ADMIN tem acesso a tudo
    if (userRole === 'ADMIN') return true;

    return userRole === role;
  }

  /**
   * Verificar se o usuário atual é ADMIN
   */
  isAdmin(): boolean {
    return this.hasRole('ADMIN');
  }

  /**
   * Verificar se o usuário atual é ANALYST
   */
  isAnalyst(): boolean {
    return this.hasRole('ANALYST');
  }

  /**
   * Verificar se o usuário atual é CLIENT
   */
  isClient(): boolean {
    return this.hasRole('CLIENT');
  }

  /**
   * Salvar tokens no localStorage
   */
  saveTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
  }

  /**
   * Limpar tokens do localStorage
   */
  clearTokens(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }

  /**
   * Obter access token
   */
  getAccessToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  /**
   * Obter refresh token
   */
  getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  }

  /**
   * Formatar CPF (xxx.xxx.xxx-xx)
   */
  formatCpf(cpf: string): string {
    if (!cpf) return '';
    const digits = cpf.replace(/\D/g, '');
    if (digits.length !== 11) return cpf;
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }

  /**
   * Formatar CEP (xxxxx-xxx)
   */
  formatCep(cep: string): string {
    if (!cep) return '';
    const digits = cep.replace(/\D/g, '');
    if (digits.length !== 8) return cep;
    return digits.replace(/(\d{5})(\d{3})/, '$1-$2');
  }

  /**
   * Formatar telefone ((xx) xxxxx-xxxx)
   */
  formatPhone(phone: string): string {
    if (!phone) return '';
    const digits = phone.replace(/\D/g, '');
    if (digits.length === 10) {
      return digits.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    }
    if (digits.length === 11) {
      return digits.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
    return phone;
  }

  /**
   * Mapear role para nome amigável
   */
  getRoleLabel(role: string): string {
    const labels: { [key: string]: string } = {
      'ADMIN': 'Administrador',
      'ANALYST': 'Analista',
      'CLIENT': 'Cliente'
    };
    return labels[role] || role;
  }

  /**
   * Mapear role para cor (CSS class)
   */
  getRoleClass(role: string): string {
    const classes: { [key: string]: string } = {
      'ADMIN': 'role-admin',
      'ANALYST': 'role-analyst',
      'CLIENT': 'role-client'
    };
    return classes[role] || '';
  }

  /**
   * Mapear status para nome amigável
   */
  getStatusLabel(enabled: boolean): string {
    return enabled ? 'Ativo' : 'Inativo';
  }

  /**
   * Mapear status para cor (CSS class)
   */
  getStatusClass(enabled: boolean): string {
    return enabled ? 'status-active' : 'status-inactive';
  }
}
