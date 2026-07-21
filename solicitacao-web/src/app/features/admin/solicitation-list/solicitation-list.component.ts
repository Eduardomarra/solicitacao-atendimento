import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, PageEvent, MatPaginator } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { HeaderComponent } from '../../../shared/header/header.component';
import { AdminService, Solicitation, PageResponse } from '../../../core/services/admin.service';
import { SolicitationFormComponent } from '../solicitation-form/solicitation-form.component';
import { SolicitationAnalysisComponent } from '../solicitation-analysis/solicitation-analysis.component';
import { ToastrService } from 'ngx-toastr';
import { MaterialModule } from "../../../shared/material.module";

@Component({
  selector: 'app-solicitation-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDialogModule,
    MatTooltipModule,
    HeaderComponent,
    MaterialModule
],
  templateUrl: './solicitation-list.component.html',
  styleUrls: ['./solicitation-list.component.scss']
})
export class SolicitationListComponent implements OnInit {
  private adminService = inject(AdminService);
  private dialog = inject(MatDialog);
  private router = inject(Router);
  private toastr = inject(ToastrService);
  private fb = inject(FormBuilder);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  dataSource = new MatTableDataSource<Solicitation>([]);
  displayedColumns: string[] = ['title', 'clientName', 'status', 'state', 'priority', 'createdAt', 'actions'];
  isLoading = false;
  totalElements = 0;
  pageSize = 10;
  currentPage = 0;

  ufList = [
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
    'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
    'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
  ];

  filterForm = this.fb.group({
    status: [''],
    state: ['']
  });

  ngOnInit(): void {
    this.loadSolicitations();
  }

  loadSolicitations(): void {
    this.isLoading = true;
    const status = this.filterForm.get('status')?.value || undefined;
    const state = this.filterForm.get('state')?.value || undefined;

    this.adminService.getAllSolicitations(status, undefined, state, this.currentPage, this.pageSize)
      .subscribe({
        next: (response: PageResponse<Solicitation>) => {
          this.dataSource.data = response.content;
          this.totalElements = response.totalElements;
          this.isLoading = false;
        },
        error: (err) => {
          this.isLoading = false;
          this.toastr.error('Erro ao carregar solicitações');
          console.error(err);
        }
      });
  }

  clearFilters(): void {
    this.filterForm.reset({ status: '', state: '' });
    this.currentPage = 0;
    this.loadSolicitations();
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadSolicitations();
  }

  openCreateSolicitation(): void {
  this.router.navigate(['/admin/solicitations/new']);
}

  editSolicitation(item: Solicitation): void {
  this.router.navigate(['/admin/solicitations/edit', item.id]);
}

  canEdit(item: Solicitation): boolean {
    return item.status === 'DRAFT' || item.status === 'SUBMITTED';
  }

  canDelete(item: Solicitation): boolean {
    return ['DRAFT', 'SUBMITTED'].includes(item.status);
  }

  deleteSolicitation(item: Solicitation): void {
    if (!confirm(`Deseja realmente excluir a solicitação "${item.title}"?`)) return;

    this.adminService.deleteSolicitation(item.id).subscribe({
      next: () => {
        this.toastr.success('Solicitação excluída com sucesso!');
        this.loadSolicitations();
      },
      error: (err) => {
        this.toastr.error(err.error?.message || 'Erro ao excluir solicitação');
      }
    });
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'SUBMITTED': 'status-submitted',
      'IN_REVIEW': 'status-review',
      'APPROVED': 'status-approved',
      'REJECTED': 'status-rejected',
      'DRAFT': 'status-draft'
    };
    return classes[status] || '';
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'SUBMITTED': 'Enviado',
      'IN_REVIEW': 'Em Análise',
      'APPROVED': 'Aprovado',
      'REJECTED': 'Rejeitado',
      'DRAFT': 'Rascunho'
    };
    return labels[status] || status;
  }

  getPriorityClass(priority: string): string {
    return priority?.toLowerCase() || '';
  }

  formatDate(date: string): string {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }
}
