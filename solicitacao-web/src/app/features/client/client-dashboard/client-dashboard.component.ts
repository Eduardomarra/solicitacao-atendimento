import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ToastrService } from 'ngx-toastr';
import { HeaderComponent } from '../shared/header/header.component';
import { SolicitationService } from '../../../core/services/solicitation.service';

@Component({
  selector: 'app-client-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    HeaderComponent
  ],
  templateUrl: './client-dashboard.component.html',
  styleUrls: ['./client-dashboard.component.scss']
})
export class ClientDashboardComponent implements OnInit {
  private solicitationService = inject(SolicitationService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  solicitations: any[] = [];
  displayedColumns: string[] = ['title', 'status', 'city', 'state', 'createdAt', 'actions'];
  isLoading = false;
  totalSolicitations = 0;

  ngOnInit(): void {
    this.loadSolicitations();
  }

  loadSolicitations(): void {
    this.isLoading = true;
    this.solicitationService.getMySolicitations(0, 100).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.solicitations = response.content || response || [];
        this.totalSolicitations = this.solicitations.length;
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Erro ao carregar solicitações:', err);
        this.toastr.error('Erro ao carregar suas solicitações');
      }
    });
  }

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

  canEdit(status: string): boolean {
    return status === 'DRAFT';
  }

  canSubmit(status: string): boolean {
    return status === 'DRAFT';
  }

  canDelete(status: string): boolean {
    return status === 'DRAFT';
  }

 editSolicitation(id: string): void {
  this.router.navigate(['/client/new', id]);
}

  submitSolicitation(id: string): void {
    if (!confirm('Deseja enviar esta solicitação para análise?')) return;

    this.solicitationService.submit(id).subscribe({
      next: () => {
        this.toastr.success('Solicitação enviada para análise com sucesso!');
        this.loadSolicitations();
      },
      error: (err) => {
        this.toastr.error(err.error?.message || 'Erro ao enviar solicitação');
        console.error(err);
      }
    });
  }

  deleteSolicitation(id: string): void {
    if (!confirm('Deseja realmente excluir esta solicitação?')) return;

    this.solicitationService.deleteSolicitation(id).subscribe({
      next: () => {
        this.toastr.success('Solicitação excluída com sucesso');
        this.loadSolicitations();
      },
      error: (err) => {
        this.toastr.error(err.error?.message || 'Erro ao excluir solicitação');
        console.error(err);
      }
    });
  }

  viewSolicitation(id: string): void {
    this.router.navigate(['/client/solicitation', id]);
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
}
