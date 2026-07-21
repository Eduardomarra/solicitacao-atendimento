import { Component, inject, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { AuthService } from '../../core/services/auth.service';
import { MatDivider } from "@angular/material/divider";

@Component({
  selector: 'app-admin-header',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatDivider
],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  @Input() showBackButton: boolean = false;
  @Input() backRoute: string = '/admin';

  pageTitle = 'Dashboard';
  userName = '';
  userRole = '';

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    this.userName = user?.name || 'Usuário';
    this.userRole = user?.role || '';
    this.updatePageTitle();
  }

  toggleSidebar(): void {
    // Será implementado com o sidebar
    console.log('Toggle sidebar');
  }

  goBack(): void {
    this.router.navigate([this.backRoute]);
  }

  logout(): void {
    this.authService.logout();
  }

  private updatePageTitle(): void {
    const currentRoute = this.router.url;
    if (currentRoute.includes('/admin/users')) {
      this.pageTitle = 'Gerenciar Usuários';
    } else if (currentRoute.includes('/admin/coverage')) {
      this.pageTitle = 'Cobertura de Analistas';
    } else if (currentRoute.includes('/admin/solicitations')) {
      this.pageTitle = 'Solicitações';
    } else {
      this.pageTitle = 'Dashboard';
    }
  }
}
