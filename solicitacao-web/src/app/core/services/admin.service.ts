import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  enabled: boolean;
  createdAt: string;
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

export interface CoverageRequest {
  states: string[];
}

export interface Solicitation {
  id: string;
  clientId: string;
  clientName?: string;
  status: 'DRAFT' | 'SUBMITTED' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED';
  currentStep: number;
  serviceType: string;
  title: string;
  description: string;
  cep: string;
  number: string;
  complement: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  preferredDate: string;
  estimatedValue: number;
  termsAccepted: boolean;
  createdAt: string;
  updatedAt: string;
  submittedAt: string;
  analyzedAt: string;
  analyzedBy: string;
  analysisComment: string;
}

export interface AdminCreateSolicitationRequest {
  clientId: string;
  serviceType?: string;
  title?: string;
  description?: string;
  cep?: string;
  number?: string;
  complement?: string;
  street?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  preferredDate?: string;
  estimatedValue?: number;
  termsAccepted?: boolean;
  submitDirectly?: boolean;
}

export interface AdminUpdateSolicitationRequest {
  serviceType?: string;
  title?: string;
  description?: string;
  cep?: string;
  number?: string;
  complement?: string;
  street?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  preferredDate?: string;
  estimatedValue?: number;
  termsAccepted?: boolean;
  submitDirectly?: boolean;
}

export interface AnalystDecisionRequest {
  decision: 'APPROVE' | 'REJECT';
  comment: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalSolicitations: number;
  analysts: number;
  clients: number;
  admins: number;
  pendingSolicitations: number;
  approvedSolicitations: number;
  rejectedSolicitations: number;
  inReviewSolicitations: number;
  draftSolicitations: number;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // ============================================
  // USERS
  // ============================================

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/admin/users`);
  }

  getUser(id: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/admin/users/${id}`);
  }

  createUser(user: CreateUserRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/admin/users`, user);
  }

  updateUser(id: string, user: UpdateUserRequest): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/admin/users/${id}`, user);
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/admin/users/${id}`);
  }

  // ============================================
  // ANALYST COVERAGE
  // ============================================

  getAnalystCoverage(userId: string): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/admin/analysts/${userId}/coverage`);
  }

  updateAnalystCoverage(userId: string, coverage: CoverageRequest): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/admin/analysts/${userId}/coverage`, coverage);
  }

  // ============================================
  // SOLICITATIONS - ADMIN
  // ============================================

  /**
   * Listar todas as solicitações com filtros
   */
  getAllSolicitations(
    status?: string,
    clientId?: string,
    state?: string,
    page: number = 0,
    size: number = 20
  ): Observable<PageResponse<Solicitation>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (status) params = params.set('status', status);
    if (clientId) params = params.set('clientId', clientId);
    if (state) params = params.set('state', state);

    return this.http.get<PageResponse<Solicitation>>(`${this.apiUrl}/admin/solicitations`, { params });
  }

  /**
   * Buscar solicitação por ID
   */
  getSolicitation(id: string): Observable<Solicitation> {
    return this.http.get<Solicitation>(`${this.apiUrl}/admin/solicitations/${id}`);
  }

  /**
   * Criar solicitação como ADMIN
   */
  createSolicitation(request: AdminCreateSolicitationRequest): Observable<Solicitation> {
    return this.http.post<Solicitation>(`${this.apiUrl}/admin/solicitations`, request);
  }

  /**
   * Atualizar solicitação como ADMIN
   */
  updateSolicitation(id: string, request: AdminUpdateSolicitationRequest): Observable<Solicitation> {
    return this.http.put<Solicitation>(`${this.apiUrl}/admin/solicitations/${id}`, request);
  }

  /**
   * Deletar solicitação (ADMIN pode deletar qualquer uma)
   */
  deleteSolicitation(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/admin/solicitations/${id}`);
  }

  /**
   * Iniciar análise
   */
  startAnalysis(id: string): Observable<Solicitation> {
    return this.http.post<Solicitation>(`${this.apiUrl}/admin/solicitations/${id}/start-analysis`, {});
  }

  /**
   * Decidir (aprovar/reprovar)
   */
  decideSolicitation(id: string, request: AnalystDecisionRequest): Observable<Solicitation> {
    return this.http.post<Solicitation>(`${this.apiUrl}/admin/solicitations/${id}/decide`, request);
  }

  /**
   * Solicitar revisão
   */
  requestRevision(id: string, comment: string): Observable<Solicitation> {
    return this.http.post<Solicitation>(`${this.apiUrl}/admin/solicitations/${id}/request-revision`, { comment });
  }

  /**
   * Enviar solicitação para análise (ADMIN)
   * Usado quando o ADMIN cria uma solicitação e quer enviar diretamente
   */
  submitSolicitation(id: string): Observable<Solicitation> {
    return this.http.post<Solicitation>(`${this.apiUrl}/admin/solicitations/${id}/submit`, {});
  }

  /**
   * Atualizar status da solicitação (ADMIN)
   * Útil para alterações rápidas de status
   */
  updateSolicitationStatus(id: string, status: string): Observable<Solicitation> {
    return this.http.put<Solicitation>(`${this.apiUrl}/admin/solicitations/${id}/status`, { status });
  }

  /**
   * Buscar solicitações por cliente
   */
  getSolicitationsByClient(clientId: string, page: number = 0, size: number = 20): Observable<PageResponse<Solicitation>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('clientId', clientId);

    return this.http.get<PageResponse<Solicitation>>(`${this.apiUrl}/admin/solicitations`, { params });
  }

  /**
   * Buscar solicitações por status
   */
  getSolicitationsByStatus(status: string, page: number = 0, size: number = 20): Observable<PageResponse<Solicitation>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('status', status);

    return this.http.get<PageResponse<Solicitation>>(`${this.apiUrl}/admin/solicitations`, { params });
  }

  /**
   * Buscar solicitações por UF
   */
  getSolicitationsByState(state: string, page: number = 0, size: number = 20): Observable<PageResponse<Solicitation>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('state', state);

    return this.http.get<PageResponse<Solicitation>>(`${this.apiUrl}/admin/solicitations`, { params });
  }

  /**
   * Obter estatísticas de solicitações
   */
  getSolicitationStats(): Observable<{
    total: number;
    byStatus: { [key: string]: number };
    byState: { [key: string]: number };
  }> {
    return this.http.get<any>(`${this.apiUrl}/admin/solicitations/stats`);
  }

  // ============================================
  // DASHBOARD STATS
  // ============================================

  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.apiUrl}/admin/dashboard/stats`);
  }
}
