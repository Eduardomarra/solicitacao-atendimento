import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';
import { HeaderComponent } from '../../../shared/header/header.component';
import { AdminService } from '../../../core/services/admin.service';

interface DashboardStats {
  totalUsers: number;
  totalSolicitations: number;
  analysts: number;
  clients: number;
  admins: number;
  pendingSolicitations: number;
  approvedSolicitations: number;
  rejectedSolicitations: number;
  inReviewSolicitations: number;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    HeaderComponent
  ],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
  private adminService = inject(AdminService);
  private toastr = inject(ToastrService);

  isLoading = true;
  stats: DashboardStats = {
    totalUsers: 0,
    totalSolicitations: 0,
    analysts: 0,
    clients: 0,
    admins: 0,
    pendingSolicitations: 0,
    approvedSolicitations: 0,
    rejectedSolicitations: 0,
    inReviewSolicitations: 0
  };

  recentActivities: any[] = [];

  ngOnInit(): void {
    this.loadDashboardStats();
  }

  loadDashboardStats(): void {
    this.isLoading = true;
    this.adminService.getDashboardStats().subscribe({
      next: (data) => {
        this.stats = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Erro ao carregar estatísticas:', err);
        this.toastr.error('Erro ao carregar estatísticas do dashboard');
      }
    });
  }

  refresh(): void {
    this.loadDashboardStats();
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'SUBMITTED': 'status-pending',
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
}
