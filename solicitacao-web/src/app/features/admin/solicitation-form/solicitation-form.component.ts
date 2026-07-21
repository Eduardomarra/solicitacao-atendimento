import { Component, inject, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';
import { AdminService, AdminCreateSolicitationRequest, AdminUpdateSolicitationRequest } from '../../../core/services/admin.service';
import { UserService } from '../../../core/services/user.service';

const UF_LIST = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
  'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

const SERVICE_TYPES = ['INSTALLATION', 'MAINTENANCE', 'INSPECTION'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];

@Component({
  selector: 'app-solicitation-form',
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
    MatDatepickerModule,
    MatNativeDateModule,
    MatCheckboxModule,
    MatAutocompleteModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './solicitation-form.component.html',
  styleUrls: ['./solicitation-form.component.scss']
})
export class SolicitationFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private adminService = inject(AdminService);
  private userService = inject(UserService);
  private dialogRef = inject(MatDialogRef<SolicitationFormComponent>);
  private toastr = inject(ToastrService);
  @Inject(MAT_DIALOG_DATA) public data: any;

  clients: any[] = [];
  isLoading = false;
  isSearchingCep = false;
  ufList = UF_LIST;
  serviceTypes = SERVICE_TYPES;
  priorities = PRIORITIES;

  form: FormGroup = this.fb.group({
    clientId: ['', Validators.required],
    serviceType: [''],
    title: ['', [Validators.minLength(3), Validators.maxLength(80)]],
    description: ['', [Validators.minLength(20), Validators.maxLength(1000)]],
    cep: [''],
    number: [''],
    complement: [''],
    street: [''],
    neighborhood: [''],
    city: [''],
    state: [''],
    priority: [''],
    preferredDate: [''],
    estimatedValue: [null],
    termsAccepted: [false],
    submitDirectly: [false]
  });

  ngOnInit(): void {
    this.loadClients();

    if (this.data?.id) {
      this.loadSolicitation();
    }
  }

  loadClients(): void {
    this.userService.getUsers().subscribe({
      next: (users) => {
        this.clients = users.filter((u: any) => u.role === 'CLIENT');
      },
      error: (err) => {
        this.toastr.error('Erro ao carregar clientes');
        console.error(err);
      }
    });
  }

  loadSolicitation(): void {
    this.isLoading = true;
    this.adminService.getSolicitation(this.data.id).subscribe({
      next: (solicitation) => {
        this.form.patchValue({
          clientId: solicitation.clientId,
          serviceType: solicitation.serviceType,
          title: solicitation.title,
          description: solicitation.description,
          cep: solicitation.cep,
          number: solicitation.number,
          complement: solicitation.complement,
          street: solicitation.street,
          neighborhood: solicitation.neighborhood,
          city: solicitation.city,
          state: solicitation.state,
          priority: solicitation.priority,
          preferredDate: solicitation.preferredDate ? new Date(solicitation.preferredDate) : '',
          estimatedValue: solicitation.estimatedValue,
          termsAccepted: solicitation.termsAccepted
        });
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.toastr.error('Erro ao carregar solicitação');
      }
    });
  }

  buscarCep(): void {
    const cep = this.form.get('cep')?.value?.replace(/\D/g, '');
    if (!cep || cep.length !== 8) {
      this.toastr.warning('Digite um CEP válido com 8 dígitos');
      return;
    }

    this.isSearchingCep = true;
    this.userService.buscarCep(cep).subscribe({
      next: (data) => {
        this.isSearchingCep = false;
        if (data.erro) {
          this.toastr.error('CEP não encontrado');
          return;
        }
        this.form.patchValue({
          street: data.logradouro || '',
          neighborhood: data.bairro || '',
          city: data.localidade || '',
          state: data.uf || ''
        });
        this.toastr.success('CEP encontrado com sucesso!');
      },
      error: (err) => {
        this.isSearchingCep = false;
        this.toastr.error('Erro ao buscar CEP');
        console.error(err);
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toastr.warning('Preencha todos os campos obrigatórios');
      return;
    }

    this.isLoading = true;
    const formValue = this.form.value;

    // Converter data para string ISO
    let preferredDate = null;
    if (formValue.preferredDate instanceof Date) {
      preferredDate = formValue.preferredDate.toISOString().split('T')[0];
    } else if (formValue.preferredDate) {
      preferredDate = formValue.preferredDate;
    }

    // Limpar CEP (remover formatação)
    const cep = formValue.cep ? formValue.cep.replace(/\D/g, '') : '';

    // Construir objeto com campos não vazios
    const baseRequest: any = {
      clientId: formValue.clientId
    };

    // Adicionar campos apenas se tiverem valor
    if (formValue.serviceType) baseRequest.serviceType = formValue.serviceType;
    if (formValue.title) baseRequest.title = formValue.title;
    if (formValue.description) baseRequest.description = formValue.description;
    if (cep) baseRequest.cep = cep;
    if (formValue.number) baseRequest.number = formValue.number;
    if (formValue.complement) baseRequest.complement = formValue.complement;
    if (formValue.street) baseRequest.street = formValue.street;
    if (formValue.neighborhood) baseRequest.neighborhood = formValue.neighborhood;
    if (formValue.city) baseRequest.city = formValue.city;
    if (formValue.state) baseRequest.state = formValue.state;
    if (formValue.priority) baseRequest.priority = formValue.priority;
    if (preferredDate) baseRequest.preferredDate = preferredDate;
    if (formValue.estimatedValue !== null && formValue.estimatedValue !== undefined) {
      baseRequest.estimatedValue = Number(formValue.estimatedValue);
    }
    if (formValue.termsAccepted !== null && formValue.termsAccepted !== undefined) {
      baseRequest.termsAccepted = formValue.termsAccepted;
    }
    if (formValue.submitDirectly !== null && formValue.submitDirectly !== undefined) {
      baseRequest.submitDirectly = formValue.submitDirectly;
    }

    if (this.data?.id) {
      // ATUALIZAR
      this.adminService.updateSolicitation(this.data.id, baseRequest).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.toastr.success('Solicitação atualizada com sucesso!');
          this.dialogRef.close(true);
        },
        error: (err) => {
          this.isLoading = false;
          console.error('Erro detalhado:', err);
          const errorMessage = err.error?.message || err.message || 'Erro ao atualizar solicitação';
          this.toastr.error(errorMessage);
        }
      });
    } else {
      // CRIAR
      this.adminService.createSolicitation(baseRequest).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.toastr.success('Solicitação criada com sucesso!');
          this.dialogRef.close(true);
        },
        error: (err) => {
          this.isLoading = false;
          console.error('Erro detalhado:', err);

          // Tentar extrair mensagem de erro do backend
          let errorMessage = 'Erro ao criar solicitação';
          if (err.error?.message) {
            errorMessage = err.error.message;
          } else if (err.error?.errors) {
            const errors = err.error.errors;
            errorMessage = Object.values(errors).join(', ');
          } else if (err.message) {
            errorMessage = err.message;
          }

          this.toastr.error(errorMessage);
        }
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close(false);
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
