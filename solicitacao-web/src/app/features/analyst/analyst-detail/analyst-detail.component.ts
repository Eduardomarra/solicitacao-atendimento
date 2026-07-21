import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { ToastrService } from 'ngx-toastr';
import { HeaderComponent } from '../shared/header/header.component';
import { SolicitationService } from '../../../core/services/solicitation.service';
import { SolicitationStatus, ServiceType, Priority } from '../../../core/models/enums';
import { MaterialModule } from "../../../shared/material.module";

@Component({
  selector: 'app-analyst-detail',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    HeaderComponent,
    MaterialModule
],
  templateUrl: './analyst-detail.component.html',
  styleUrls: ['./analyst-detail.component.scss']
})
export class AnalystDetailComponent implements OnInit {
  private solicitationService = inject(SolicitationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toastr = inject(ToastrService);
  private fb = inject(FormBuilder);

  solicitation: any = null;
  isLoading = true;
  isSubmitting = false;

  decisionForm = this.fb.group({
    decision: ['', [Validators.required]],
    comment: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]]
  });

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
      this.router.navigate(['/analyst']);
    }
  }

  loadSolicitation(id: string): void {
    this.isLoading = true;
    this.solicitationService.getForAnalyst(id).subscribe({
      next: (data) => {
        this.solicitation = data;
        this.isLoading = false;
        this.updateDecisionForm();
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Erro ao carregar solicitação:', err);
        this.toastr.error(err.error?.message || 'Erro ao carregar solicitação');
        this.router.navigate(['/analyst']);
      }
    });
  }

  updateDecisionForm(): void {
    if (this.solicitation.status === 'APPROVED') {
      this.decisionForm.patchValue({ decision: 'APPROVE' });
    } else if (this.solicitation.status === 'REJECTED') {
      this.decisionForm.patchValue({ decision: 'REJECT' });
    }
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

  canAnalyze(): boolean {
    return this.solicitation?.status === 'SUBMITTED' ||
           this.solicitation?.status === 'IN_REVIEW';
  }

  canDecide(): boolean {
    return this.solicitation?.status === 'SUBMITTED' ||
           this.solicitation?.status === 'IN_REVIEW';
  }

  startAnalysis(): void {
    if (!confirm('Deseja iniciar a análise desta solicitação?')) return;

    this.isSubmitting = true;
    this.solicitationService.startAnalysis(this.solicitation.id).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        this.toastr.success('Análise iniciada com sucesso!');
        this.loadSolicitation(this.solicitation.id);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.toastr.error(err.error?.message || 'Erro ao iniciar análise');
        console.error(err);
      }
    });
  }

  submitDecision(): void {
    if (this.decisionForm.invalid) {
      this.toastr.warning('Preencha a decisão e o comentário');
      return;
    }

    const { decision, comment } = this.decisionForm.value;
    const action = decision === 'APPROVE' ? 'aprovar' : 'rejeitar';

    if (!confirm(`Deseja ${action} esta solicitação?`)) return;

    this.isSubmitting = true;
    this.solicitationService.decide(this.solicitation.id, decision!, comment!).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        this.toastr.success(`Solicitação ${action}da com sucesso!`);
        this.loadSolicitation(this.solicitation.id);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.toastr.error(err.error?.message || 'Erro ao decidir solicitação');
        console.error(err);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/analyst']);
  }
}
