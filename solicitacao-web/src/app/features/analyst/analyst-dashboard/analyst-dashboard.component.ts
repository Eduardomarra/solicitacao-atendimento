import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ToastrService } from 'ngx-toastr';
import { HeaderComponent } from '../shared/header/header.component';
import { SolicitationService } from '../../../core/services/solicitation.service';
import { SolicitationStatus } from '../../../core/models/enums';

@Component({
  selector: 'app-analyst-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    HeaderComponent
  ],
  templateUrl: './analyst-dashboard.component.html',
  styleUrls: ['./analyst-dashboard.component.scss']
})
export class AnalystDashboardComponent implements OnInit {
  private solicitationService = inject(SolicitationService);
  private router = inject(Router);
  private toastr = inject(ToastrService);
  private fb = inject(FormBuilder);

  solicitations: any[] = [];
  displayedColumns: string[] = ['title', 'clientName', 'status', 'city', 'state', 'priority', 'createdAt', 'actions'];
  isLoading = false;
  totalElements = 0;
  pageSize = 20;
  pageIndex = 0;

  statusOptions = [
    { value: '', label: 'Todos' },
    { value: 'SUBMITTED', label: 'Enviado' },
    { value: 'IN_REVIEW', label: 'Em Análise' },
    { value: 'APPROVED', label: 'Aprovado' },
    { value: 'REJECTED', label: 'Rejeitado' }
  ];

  filterForm = this.fb.group({
    status: ['']
  });

  ngOnInit(): void {
    this.loadSolicitations();

    // Subscribe às mudanças do filtro
    this.filterForm.get('status')?.valueChanges.subscribe(() => {
      this.pageIndex = 0;
      this.loadSolicitations();
    });
  }

  loadSolicitations(): void {
    this.isLoading = true;
    const status = this.filterForm.get('status')?.value || undefined;

    this.solicitationService.listForAnalyst(status, this.pageIndex, this.pageSize).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.solicitations = response.content || [];
        this.totalElements = response.totalElements || 0;
      },
      error: (err) => {
        this.isLoading = false;
        this.toastr.error(err.error?.message || 'Erro ao carregar solicitações');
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

  getPriorityLabel(priority: string): string {
    const labels: { [key: string]: string } = {
      'LOW': 'Baixa',
      'MEDIUM': 'Média',
      'HIGH': 'Alta'
    };
    return labels[priority] || priority;
  }

  getPriorityClass(priority: string): string {
    const classes: { [key: string]: string } = {
      'LOW': 'priority-low',
      'MEDIUM': 'priority-medium',
      'HIGH': 'priority-high'
    };
    return classes[priority] || '';
  }

  canAnalyze(status: string): boolean {
    return status === 'SUBMITTED' || status === 'IN_REVIEW';
  }

  viewDetail(id: string): void {
    this.router.navigate(['/analyst/detail', id]);
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadSolicitations();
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

  clearFilters(): void {
    this.filterForm.patchValue({ status: '' });
  }
}
