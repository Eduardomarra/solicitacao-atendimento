import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { HeaderComponent } from '../../../shared/header/header.component';
import { AdminService } from '../../../core/services/admin.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { UserFormComponent } from '../user-form/user-form.component';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  enabled: boolean;
  createdAt: string;
}

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatTooltipModule,
    HeaderComponent
  ],
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss']
})
export class UserManagementComponent implements OnInit {
   private adminService = inject(AdminService);
  private authService = inject(AuthService);
  private dialog = inject(MatDialog);
  private toastr = inject(ToastrService);
  private fb = inject(FormBuilder);

  users: User[] = [];
  filteredUsers: User[] = [];
  displayedColumns: string[] = ['name', 'role', 'enabled', 'createdAt', 'actions'];
  isLoading = false;
  totalUsers = 0;
  pageSize = 10;
  currentPage = 0;

  filterForm = this.fb.group({
    search: [''],
    role: [''],
    status: ['']
  });

  ngOnInit(): void {
    this.loadUsers();
    this.filterForm.valueChanges.subscribe(() => this.applyFilters());
  }

  loadUsers(): void {
    this.isLoading = true;
    this.adminService.getUsers().subscribe({
      next: (users: User[]) => {
        this.users = users;
        this.totalUsers = users.length;
        this.applyFilters();
        this.isLoading = false;
        this.toastr.success('Usuários carregados com sucesso');
      },
      error: (err) => {
        this.isLoading = false;
        this.toastr.error('Erro ao carregar usuários');
        console.error(err);
      }
    });
  }

  applyFilters(): void {
    const search = this.filterForm.value.search?.toLowerCase() || '';
    const role = this.filterForm.value.role;
    const status = this.filterForm.value.status;

    this.filteredUsers = this.users.filter(user => {
      const matchesSearch = user.name.toLowerCase().includes(search) ||
                           user.email.toLowerCase().includes(search);

      const matchesRole = !role || user.role === role;
      const matchesStatus = status === '' || user.enabled.toString() === status;

      return matchesSearch && matchesRole && matchesStatus;
    });

    // Paginação
    const start = this.currentPage * this.pageSize;
    const end = start + this.pageSize;
    this.filteredUsers = this.filteredUsers.slice(start, end);
  }

  clearFilters(): void {
    this.filterForm.reset({
      search: '',
      role: '',
      status: ''
    });
    this.currentPage = 0;
    this.applyFilters();
  }

  getRoleClass(role: string): string {
    return role.toLowerCase();
  }

  getRoleLabel(role: string): string {
    const labels: { [key: string]: string } = {
      'ADMIN': 'Administrador',
      'ANALYST': 'Analista',
      'CLIENT': 'Cliente'
    };
    return labels[role] || role;
  }

  openCreateUser(): void {
    const dialogRef = this.dialog.open(UserFormComponent, {
      width: '500px',
      data: null
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadUsers();
      }
    });
  }

  editUser(user: User): void {
    const dialogRef = this.dialog.open(UserFormComponent, {
      width: '500px',
      data: user
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadUsers();
      }
    });
  }

  toggleUserStatus(user: User): void {
  const action = user.enabled ? 'desabilitar' : 'habilitar';
  if (!confirm(`Deseja ${action} o usuário ${user.name}?`)) return;

  this.adminService.updateUser(user.id, { enabled: !user.enabled }).subscribe({
    next: () => {
      user.enabled = !user.enabled;
      this.toastr.success(`Usuário ${user.enabled ? 'habilitado' : 'desabilitado'} com sucesso`);
      this.loadUsers();
    },
    error: (err) => {
      this.toastr.error(err.error?.message || 'Erro ao alterar status do usuário');
      console.error(err);
    }
  });
}

  deleteUser(user: User): void {
    if (!confirm(`Deseja realmente excluir o usuário ${user.name}?`)) return;

    this.adminService.deleteUser(user.id).subscribe({
      next: () => {
        this.users = this.users.filter(u => u.id !== user.id);
        this.totalUsers = this.users.length;
        this.applyFilters();
        this.toastr.success('Usuário excluído com sucesso');
      },
      error: (err) => {
        this.toastr.error('Erro ao excluir usuário');
        console.error(err);
      }
    });
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.applyFilters();
  }

  formatDate(date: string): string {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }
}
