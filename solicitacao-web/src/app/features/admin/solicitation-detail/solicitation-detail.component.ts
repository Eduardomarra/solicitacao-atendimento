import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { HeaderComponent } from '../../../shared/header/header.component';
import { AdminService, Solicitation } from '../../../core/services/admin.service';
import { SolicitationAnalysisComponent } from '../solicitation-analysis/solicitation-analysis.component';
import { MaterialModule } from "../../../shared/material.module";

@Component({
  selector: 'app-solicitation-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatDialogModule,
    HeaderComponent,
    MaterialModule
],
  templateUrl: './solicitation-detail.component.html',
  styleUrls: ['./solicitation-detail.component.scss']
})
export class SolicitationDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private adminService = inject(AdminService);
  private dialog = inject(MatDialog);
  private toastr = inject(ToastrService);

  solicitation: Solicitation | null = null;
  isLoading = true;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadSolicitation(id);
    } else {
      this.toastr.error('ID da solicitação não informado');
      this.router.navigate(['/admin/solicitations']);
    }
  }

  loadSolicitation(id: string): void {
    this.isLoading = true;
    this.adminService.getSolicitation(id).subscribe({
      next: (data) => {
        this.solicitation = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.toastr.error('Erro ao carregar solicitação');
        this.router.navigate(['/admin/solicitations']);
      }
    });
  }

  // ============ AÇÕES ============

  canEdit(): boolean {
    if (!this.solicitation) return false;
    return this.solicitation.status === 'DRAFT' || this.solicitation.status === 'SUBMITTED';
  }

  canStartAnalysis(): boolean {
    return this.solicitation?.status === 'SUBMITTED';
  }

  canAnalyze(): boolean {
    return this.solicitation?.status === 'IN_REVIEW';
  }

  canRequestRevision(): boolean {
    return this.solicitation?.status === 'IN_REVIEW';
  }

  canDelete(): boolean {
    if (!this.solicitation) return false;
    return ['DRAFT', 'SUBMITTED'].includes(this.solicitation.status);
  }

  editSolicitation(): void {
    if (!this.solicitation) return;
    this.router.navigate(['/admin/solicitations/edit', this.solicitation.id]);
  }

  startAnalysis(): void {
    if (!this.solicitation) return;

    if (!confirm('Deseja iniciar a análise desta solicitação?')) return;

    this.adminService.startAnalysis(this.solicitation.id).subscribe({
      next: () => {
        this.toastr.success('Análise iniciada com sucesso!');
        this.loadSolicitation(this.solicitation!.id);
      },
      error: (err) => {
        console.error('Erro ao iniciar análise:', err);
        this.toastr.error(err.error?.message || 'Erro ao iniciar análise');
      }
    });
  }

  openAnalysis(): void {
    if (!this.solicitation) {
      this.toastr.warning('Solicitação não carregada');
      return;
    }

    // Verificar se a solicitação está em análise
    if (this.solicitation.status !== 'IN_REVIEW') {
      this.toastr.warning('Solicitação não está em análise');
      return;
    }

    // Criar um objeto com todos os dados necessários
    const dialogData = {
      id: this.solicitation.id,
      title: this.solicitation.title || 'Sem título',
      description: this.solicitation.description || '',
      clientName: this.solicitation.clientName || this.solicitation.clientId || 'Cliente não identificado',
      clientId: this.solicitation.clientId,
      status: this.solicitation.status,
      state: this.solicitation.state || '',
      priority: this.solicitation.priority || '',
      createdAt: this.solicitation.createdAt || '',
      estimatedValue: this.solicitation.estimatedValue || 0,
      analysisComment: this.solicitation.analysisComment || '',
      analyzedAt: this.solicitation.analyzedAt || '',
      analyzedBy: this.solicitation.analyzedBy || '',
      serviceType: this.solicitation.serviceType || '',
      currentStep: this.solicitation.currentStep || 0,
      termsAccepted: this.solicitation.termsAccepted || false,
      preferredDate: this.solicitation.preferredDate || '',
      street: this.solicitation.street || '',
      neighborhood: this.solicitation.neighborhood || '',
      city: this.solicitation.city || '',
      cep: this.solicitation.cep || '',
      number: this.solicitation.number || '',
      complement: this.solicitation.complement || ''
    };


    // Salvar no localStorage como fallback
    try {
      localStorage.setItem('solicitationAnalysisData', JSON.stringify(dialogData));
    } catch (e) {
      console.warn('Erro ao salvar no localStorage:', e);
    }

    const dialogRef = this.dialog.open(SolicitationAnalysisComponent, {
      width: '700px',
      maxHeight: '90vh',
      data: dialogData,
      disableClose: false
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadSolicitation(this.solicitation!.id);
      }
      // Limpar localStorage
      try {
        localStorage.removeItem('solicitationAnalysisData');
      } catch (e) {
        // ignore
      }
    });
  }

  requestRevision(): void {
    if (!this.solicitation) return;

    const comment = prompt('Digite o comentário para a revisão:');
    if (comment === null) return;

    if (!comment.trim() || comment.trim().length < 10) {
      this.toastr.warning('Comentário deve ter pelo menos 10 caracteres');
      return;
    }

    this.adminService.requestRevision(this.solicitation.id, comment).subscribe({
      next: () => {
        this.toastr.success('Revisão solicitada com sucesso!');
        this.loadSolicitation(this.solicitation!.id);
      },
      error: (err) => {
        console.error('Erro ao solicitar revisão:', err);
        this.toastr.error(err.error?.message || 'Erro ao solicitar revisão');
      }
    });
  }

  deleteSolicitation(): void {
    if (!this.solicitation) return;

    if (!confirm(`Deseja realmente excluir a solicitação "${this.solicitation.title}"?`)) {
      return;
    }

    this.adminService.deleteSolicitation(this.solicitation.id).subscribe({
      next: () => {
        this.toastr.success('Solicitação excluída com sucesso!');
        this.router.navigate(['/admin/solicitations']);
      },
      error: (err) => {
        console.error('Erro ao excluir solicitação:', err);
        this.toastr.error(err.error?.message || 'Erro ao excluir solicitação');
      }
    });
  }

  // ============ MÉTODOS DE FORMATAÇÃO ============

  /**
   * Formata CEP (xxxxx-xxx)
   */
  formatCep(cep: string): string {
    if (!cep) return '-';
    const digits = cep.replace(/\D/g, '');
    if (digits.length !== 8) return cep;
    return digits.replace(/(\d{5})(\d{3})/, '$1-$2');
  }

  /**
   * Formata CPF (xxx.xxx.xxx-xx)
   */
  formatCpf(cpf: string): string {
    if (!cpf) return '-';
    const digits = cpf.replace(/\D/g, '');
    if (digits.length !== 11) return cpf;
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }

  /**
   * Formata telefone ((xx) xxxxx-xxxx)
   */
  formatPhone(phone: string): string {
    if (!phone) return '-';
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
   * Formata data
   */
  formatDate(date: string): string {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  /**
   * Formata valor monetário
   */
  formatCurrency(value: number): string {
    if (!value && value !== 0) return '-';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  }

  /**
   * Obtém nome do status
   */
  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'DRAFT': 'Rascunho',
      'SUBMITTED': 'Enviado',
      'IN_REVIEW': 'Em Análise',
      'APPROVED': 'Aprovado',
      'REJECTED': 'Rejeitado'
    };
    return labels[status] || status;
  }

  /**
   * Obtém classe CSS do status
   */
  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'DRAFT': 'status-draft',
      'SUBMITTED': 'status-submitted',
      'IN_REVIEW': 'status-review',
      'APPROVED': 'status-approved',
      'REJECTED': 'status-rejected'
    };
    return classes[status] || '';
  }

  /**
   * Obtém ícone do status
   */
  getStatusIcon(status: string): string {
    const icons: { [key: string]: string } = {
      'DRAFT': 'edit',
      'SUBMITTED': 'send',
      'IN_REVIEW': 'pending',
      'APPROVED': 'check_circle',
      'REJECTED': 'cancel'
    };
    return icons[status] || 'info';
  }

  /**
   * Obtém nome da prioridade
   */
  getPriorityLabel(priority: string): string {
    const labels: { [key: string]: string } = {
      'LOW': 'Baixa',
      'MEDIUM': 'Média',
      'HIGH': 'Alta'
    };
    return labels[priority] || priority;
  }

  /**
   * Obtém classe CSS da prioridade
   */
  getPriorityClass(priority: string): string {
    return priority?.toLowerCase() || '';
  }

  /**
   * Obtém nome do tipo de serviço
   */
  getServiceTypeLabel(serviceType: string): string {
    const labels: { [key: string]: string } = {
      'INSTALLATION': 'Instalação',
      'MAINTENANCE': 'Manutenção',
      'INSPECTION': 'Inspeção',
      'REPAIR': 'Reparo',
      'CONSULTING': 'Consultoria',
      'OUTRO': 'Outro'
    };
    return labels[serviceType] || serviceType;
  }

  /**
   * Formata valor com R$
   */
  formatValue(value: number): string {
    if (!value && value !== 0) return '-';
    return 'R$ ' + value.toFixed(2).replace('.', ',');
  }

  /**
   * Obtém nome do cliente
   */
  getClientName(): string {
    if (!this.solicitation) return '-';
    return this.solicitation.clientName || this.solicitation.clientId || '-';
  }

  /**
   * Verifica se a solicitação tem análise
   */
  hasAnalysis(): boolean {
    return !!(this.solicitation?.analyzedAt || this.solicitation?.analysisComment);
  }

  /**
   * Obtém o ID da solicitação (últimos 8 caracteres)
   */
  getShortId(): string {
    if (!this.solicitation) return '';
    return this.solicitation.id.substring(0, 8);
  }
}
