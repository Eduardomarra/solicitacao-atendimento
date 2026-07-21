import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';
import { HeaderComponent } from '../shared/header/header.component';
import { SolicitationService } from '../../../core/services/solicitation.service';
import { SolicitationStatus, ServiceType, Priority } from '../../../core/models/enums';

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
    MatProgressSpinnerModule,
    HeaderComponent
  ],
  templateUrl: './solicitation-detail.component.html',
  styleUrls: ['./solicitation-detail.component.scss']
})
export class SolicitationDetailComponent implements OnInit {
  private solicitationService = inject(SolicitationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  solicitation: any = null;
  isLoading = true;
  isSubmitting = false;

  statusLabels: { [key: string]: string } = {
    'DRAFT': 'Rascunho',
    'SUBMITTED': 'Enviado',
    'IN_REVIEW': 'Em Análise',
    'APPROVED': 'Aprovado',
    'REJECTED': 'Rejeitado'
  };

  statusColors: { [key: string]: string } = {
    'DRAFT': 'status-draft',
    'SUBMITTED': 'status-submitted',
    'IN_REVIEW': 'status-review',
    'APPROVED': 'status-approved',
    'REJECTED': 'status-rejected'
  };

  statusIcons: { [key: string]: string } = {
    'DRAFT': 'edit',
    'SUBMITTED': 'send',
    'IN_REVIEW': 'pending',
    'APPROVED': 'check_circle',
    'REJECTED': 'cancel'
  };

  serviceTypeLabels: { [key: string]: string } = {
    'INSTALLATION': 'Instalação',
    'MAINTENANCE': 'Manutenção',
    'INSPECTION': 'Inspeção'
  };

  priorityLabels: { [key: string]: string } = {
    'LOW': 'Baixa',
    'MEDIUM': 'Média',
    'HIGH': 'Alta'
  };

  priorityColors: { [key: string]: string } = {
    'LOW': 'priority-low',
    'MEDIUM': 'priority-medium',
    'HIGH': 'priority-high'
  };

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadSolicitation(id);
    } else {
      this.toastr.error('ID da solicitação não encontrado');
      this.router.navigate(['/client']);
    }
  }

  loadSolicitation(id: string): void {
    this.isLoading = true;
    this.solicitationService.findById(id).subscribe({
      next: (data) => {
        this.solicitation = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.toastr.error('Erro ao carregar solicitação');
        console.error(err);
        this.router.navigate(['/client']);
      }
    });
  }

  getStatusLabel(status: string): string {
    return this.statusLabels[status] || status;
  }

  getStatusClass(status: string): string {
    return this.statusColors[status] || '';
  }

  getStatusIcon(status: string): string {
    return this.statusIcons[status] || 'info';
  }

  getServiceTypeLabel(type: string): string {
    return this.serviceTypeLabels[type] || type;
  }

  getPriorityLabel(priority: string): string {
    return this.priorityLabels[priority] || priority;
  }

  getPriorityClass(priority: string): string {
    return this.priorityColors[priority] || '';
  }

  formatDate(date: string): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatCurrency(value: number): string {
    if (!value && value !== 0) return '-';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  }

  canEdit(): boolean {
    return this.solicitation?.status === 'DRAFT';
  }

  canSubmit(): boolean {
    return this.solicitation?.status === 'DRAFT' && this.solicitation?.currentStep === 3;
  }

  editSolicitation(): void {
    this.router.navigate(['/client/new', this.solicitation.id]);
  }

  submitSolicitation(): void {
    if (!confirm('Deseja enviar esta solicitação para análise?')) return;

    this.isSubmitting = true;
    this.solicitationService.submit(this.solicitation.id).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.toastr.success('Solicitação enviada para análise com sucesso!');
        this.loadSolicitation(this.solicitation.id);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.toastr.error(err.error?.message || 'Erro ao enviar solicitação');
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/client']);
  }

  // Verifica se a solicitação pode ser deletada
  canDelete(): boolean {
    return this.solicitation?.status === 'DRAFT';
  }

  deleteSolicitation(): void {
    if (!confirm('Deseja realmente excluir esta solicitação?')) return;

    this.solicitationService.deleteSolicitation(this.solicitation.id).subscribe({
      next: () => {
        this.toastr.success('Solicitação excluída com sucesso');
        this.router.navigate(['/client']);
      },
      error: (err) => {
        this.toastr.error(err.error?.message || 'Erro ao excluir solicitação');
      }
    });
  }
}
