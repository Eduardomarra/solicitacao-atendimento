import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Solicitation,
  SolicitationStep1Request,
  SolicitationStep2Request,
  SolicitationStep3Request,
  SolicitationListResponse
} from '../models/solicitation.model';

@Injectable({
  providedIn: 'root'
})
export class SolicitationService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // ============================================
  // CLIENT ENDPOINTS
  // ============================================

  /**
   * Criar nova solicitação (rascunho)
   */
  create(): Observable<Solicitation> {
    return this.http.post<Solicitation>(`${this.apiUrl}/solicitations`, {});
  }

  /**
   * Buscar solicitações do cliente logado
   */
  getMySolicitations(page: number = 0, size: number = 20): Observable<any> {
  const params = new HttpParams()
    .set('page', page.toString())
    .set('size', size.toString());
  return this.http.get<any>(`${this.apiUrl}/solicitations/my`, { params });
}

  /**
   * Buscar solicitação por ID (cliente só pode ver as suas)
   */
  findById(id: string): Observable<Solicitation> {
    return this.http.get<Solicitation>(`${this.apiUrl}/solicitations/${id}`);
  }

  /**
   * Salvar Step 1 - Dados básicos
   */
  saveStep1(id: string, data: SolicitationStep1Request): Observable<Solicitation> {
    return this.http.put<Solicitation>(`${this.apiUrl}/solicitations/${id}/step1`, data);
  }

  /**
   * Salvar Step 2 - Endereço (com ViaCEP)
   */
  saveStep2(id: string, data: SolicitationStep2Request): Observable<Solicitation> {
    return this.http.put<Solicitation>(`${this.apiUrl}/solicitations/${id}/step2`, data);
  }

  /**
   * Salvar Step 3 - Confirmação
   */
  saveStep3(id: string, data: SolicitationStep3Request): Observable<Solicitation> {
    return this.http.put<Solicitation>(`${this.apiUrl}/solicitations/${id}/step3`, data);
  }

  /**
   * Enviar solicitação para análise
   */
  submit(id: string): Observable<Solicitation> {
    return this.http.post<Solicitation>(`${this.apiUrl}/solicitations/${id}/submit`, {});
  }

  /**
   * Excluir solicitação (apenas se estiver em DRAFT)
   */
  deleteSolicitation(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/solicitations/${id}`);
  }

  // ============================================
  // ANALYST ENDPOINTS
  // ============================================

  /**
   * Listar solicitações para analista (filtradas por UF)
   */
  listForAnalyst(status?: string, page: number = 0, size: number = 20): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    // Só adicionar status se for fornecido e não vazio
    if (status && status.trim() !== '') {
      params = params.set('status', status);
    }

    return this.http.get<any>(`${this.apiUrl}/analyst/solicitations`, { params });
  }

  /**
   * Buscar solicitação para analista (com validação de UF)
   */
  getForAnalyst(id: string): Observable<Solicitation> {
    return this.http.get<Solicitation>(`${this.apiUrl}/analyst/solicitations/${id}`);
  }

  /**
   * Iniciar análise
   */
  startAnalysis(id: string): Observable<Solicitation> {
    return this.http.post<Solicitation>(`${this.apiUrl}/analyst/solicitations/${id}/start`, {});
  }

  /**
   * Decidir solicitação (APPROVE/REJECT)
   */
  decide(id: string, decision: string, comment: string): Observable<Solicitation> {
    return this.http.post<Solicitation>(`${this.apiUrl}/analyst/solicitations/${id}/decide`, {
      decision,
      comment
    });
  }

  /**
   * Buscar solicitações com filtros (Elasticsearch)
   */
  search(filters: any): Observable<any> {
    const params = new HttpParams({ fromObject: filters });
    return this.http.get<any>(`${this.apiUrl}/analyst/solicitations/search`, { params });
  }

  // ============================================
  // ADMIN ENDPOINTS
  // ============================================

  /**
   * Listar todas as solicitações (ADMIN)
   */
  listAll(status?: string, page: number = 0, size: number = 20): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<any>(`${this.apiUrl}/admin/solicitations`, { params });
  }

  /**
   * Buscar solicitação por ID (ADMIN)
   */
  getForAdmin(id: string): Observable<Solicitation> {
    return this.http.get<Solicitation>(`${this.apiUrl}/admin/solicitations/${id}`);
  }
}
