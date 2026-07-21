import { Component, inject, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';
import { AdminService, AnalystDecisionRequest } from '../../../core/services/admin.service';

@Component({
  selector: 'app-solicitation-analysis',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './solicitation-analysis.component.html',
  styleUrls: ['./solicitation-analysis.component.scss']
})
export class SolicitationAnalysisComponent implements OnInit {
  private fb = inject(FormBuilder);
  private adminService = inject(AdminService);
  private dialogRef = inject(MatDialogRef<SolicitationAnalysisComponent>);
  private toastr = inject(ToastrService);
  @Inject(MAT_DIALOG_DATA) public data: any;

  isLoading = false;
  isSubmitting = false;

  form: FormGroup = this.fb.group({
    decision: ['', Validators.required],
    comment: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]]
  });

  ngOnInit(): void {

    // Verificar se os dados foram passados corretamente
    if (!this.data) {
      // this.toastr.error('Erro ao carregar dados da solicitação');

      // Tenta buscar os dados do localStorage como fallback
      const savedData = localStorage.getItem('solicitationAnalysisData');
      if (savedData) {
        try {
          const parsedData = JSON.parse(savedData);
          this.data = parsedData;
          this.toastr.info('Dados recuperados com sucesso');
        } catch (e) {
          console.error('Erro ao recuperar dados do localStorage:', e);
        }
      }

      return;
    }

    // Verificar se o ID está presente
    if (!this.data.id) {
      console.error('❌ ID da solicitação não encontrado nos dados:', this.data);
      this.toastr.error('ID da solicitação não encontrado');
      this.dialogRef.close(false);
      return;
    }

    // Se já tiver comentário de análise, preencher
    if (this.data?.analysisComment) {
      this.form.patchValue({
        comment: this.data.analysisComment
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toastr.warning('Preencha todos os campos obrigatórios');
      return;
    }

    // Verificar se o ID da solicitação existe
    if (!this.data || !this.data.id) {
      this.toastr.error('ID da solicitação não encontrado');
      console.error('Dados inválidos:', this.data);
      return;
    }

    this.isSubmitting = true;
    const formValue = this.form.value;
    const decision = formValue.decision;
    const comment = formValue.comment;

    // Confirmar com o usuário
    const action = decision === 'APPROVE' ? 'aprovar' : 'rejeitar';
    if (!confirm(`Deseja realmente ${action} esta solicitação?`)) {
      this.isSubmitting = false;
      return;
    }

    const request: AnalystDecisionRequest = {
      decision: decision,
      comment: comment
    };

    this.adminService.decideSolicitation(this.data.id, request).subscribe({
      next: () => {
        this.isSubmitting = false;
        const message = decision === 'APPROVE'
          ? 'Solicitação aprovada com sucesso!'
          : 'Solicitação rejeitada com sucesso!';
        this.toastr.success(message);
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.isSubmitting = false;
        console.error('Erro ao analisar solicitação:', err);
        const errorMessage = err.error?.message || 'Erro ao analisar solicitação';
        this.toastr.error(errorMessage);
      }
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  // ============ MÉTODOS DE FORMATAÇÃO ============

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

  getPriorityClass(priority: string): string {
    return priority?.toLowerCase() || '';
  }

  getPriorityLabel(priority: string): string {
    const labels: { [key: string]: string } = {
      'LOW': 'Baixa',
      'MEDIUM': 'Média',
      'HIGH': 'Alta'
    };
    return labels[priority] || priority;
  }

  formatDate(date: string): string {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  formatCurrency(value: number): string {
    if (!value && value !== 0) return '-';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getErrorMessage(field: string): string {
    const control = this.form.get(field);
    if (!control) return '';

    if (control.hasError('required')) {
      return 'Campo obrigatório';
    }
    if (control.hasError('minlength')) {
      return `Mínimo de ${control.errors?.['minlength'].requiredLength} caracteres`;
    }
    if (control.hasError('maxlength')) {
      return `Máximo de ${control.errors?.['maxlength'].requiredLength} caracteres`;
    }
    return 'Campo inválido';
  }
}
