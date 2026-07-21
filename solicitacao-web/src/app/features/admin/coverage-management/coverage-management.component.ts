import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';
import { HeaderComponent } from '../../../shared/header/header.component';
import { AdminService } from '../../../core/services/admin.service';

const UF_LIST = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
  'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

interface AnalystCoverage {
  id: string;
  name: string;
  email: string;
  states: string[];
}

@Component({
  selector: 'app-coverage-management',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    HeaderComponent
  ],
  templateUrl: './coverage-management.component.html',
  styleUrls: ['./coverage-management.component.scss']
})
export class CoverageManagementComponent implements OnInit {
  private adminService = inject(AdminService);
  private toastr = inject(ToastrService);
  private fb = inject(FormBuilder);

  ufList = UF_LIST;
  analysts: any[] = [];
  analystCoverageData: AnalystCoverage[] = [];
  displayedColumns: string[] = ['name', 'email', 'states'];
  isLoading = false;
  isSaving = false;

  coverageForm: FormGroup = this.fb.group({
    analystId: ['', [Validators.required]],
    states: [[], [Validators.required, Validators.minLength(1)]]
  });

  ngOnInit(): void {
    this.loadAnalysts();
  }

  loadAnalysts(): void {
    this.isLoading = true;
    this.analysts = [];
    this.analystCoverageData = [];

    this.adminService.getUsers().subscribe({
      next: (users) => {
        // Filtrar apenas analistas
        this.analysts = users.filter(u => u.role === 'ANALYST');

        if (this.analysts.length === 0) {
          this.isLoading = false;
          this.toastr.info('Nenhum analista encontrado. Crie um analista primeiro.');
          return;
        }

        // Carregar cobertura de cada analista
        this.loadAllCoverage();
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Erro ao carregar analistas:', err);
        this.toastr.error('Erro ao carregar analistas: ' + (err.error?.message || err.message));
      }
    });
  }

  loadAllCoverage(): void {
    let loaded = 0;
    const total = this.analysts.length;

    this.analysts.forEach(analyst => {
      this.adminService.getAnalystCoverage(analyst.id).subscribe({
        next: (states) => {
          loaded++;
          this.analystCoverageData.push({
            id: analyst.id,
            name: analyst.name,
            email: analyst.email,
            states: states || []
          });

          if (loaded === total) {
            this.isLoading = false;
            // Ordenar por nome
            this.analystCoverageData.sort((a, b) => a.name.localeCompare(b.name));
          }
        },
        error: (err) => {
          loaded++;
          console.error(`Erro ao carregar cobertura do analista ${analyst.name}:`, err);
          this.analystCoverageData.push({
            id: analyst.id,
            name: analyst.name,
            email: analyst.email,
            states: []
          });

          if (loaded === total) {
            this.isLoading = false;
            this.analystCoverageData.sort((a, b) => a.name.localeCompare(b.name));
          }
        }
      });
    });
  }

  onAnalystChange(): void {
    const analystId = this.coverageForm.get('analystId')?.value;

    if (analystId) {
      const analyst = this.analystCoverageData.find(a => a.id === analystId);
      if (analyst) {
        this.coverageForm.patchValue({ states: analyst.states || [] });
      } else {
        // Buscar diretamente se não estiver na lista
        this.adminService.getAnalystCoverage(analystId).subscribe({
          next: (states) => {
            this.coverageForm.patchValue({ states: states || [] });
          },
          error: (err) => {
            console.error('Erro ao carregar cobertura:', err);
            this.coverageForm.patchValue({ states: [] });
          }
        });
      }
    }
  }

  saveCoverage(): void {
    const formValue = this.coverageForm.value;
    const analystId = formValue.analystId;
    const states = formValue.states as string[];


    if (!analystId) {
      this.toastr.warning('Selecione um analista');
      return;
    }

    if (!states || states.length === 0) {
      this.toastr.warning('Selecione pelo menos um estado');
      return;
    }

    this.isSaving = true;
    this.adminService.updateAnalystCoverage(analystId, { states }).subscribe({
      next: () => {
        this.isSaving = false;
        this.toastr.success('Cobertura atualizada com sucesso!');

        // Atualizar a lista de cobertura
        const index = this.analystCoverageData.findIndex(a => a.id === analystId);
        if (index !== -1) {
          this.analystCoverageData[index].states = states;
        } else {
          // Se não encontrou, recarregar tudo
          this.loadAllCoverage();
        }

        // Limpar formulário
        this.coverageForm.patchValue({ states: [] });
        this.coverageForm.get('analystId')?.reset();
      },
      error: (err) => {
        this.isSaving = false;
        console.error('Erro ao atualizar cobertura:', err);
        this.toastr.error(err.error?.message || 'Erro ao atualizar cobertura');
      }
    });
  }

  removeState(state: string): void {
    const currentStates = this.coverageForm.get('states')?.value as string[] || [];
    const newStates = currentStates.filter(s => s !== state);
    this.coverageForm.patchValue({ states: newStates });
  }

  refreshCoverage(): void {
    this.loadAnalysts();
  }
}
