import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatStepperModule, MatStepper } from '@angular/material/stepper';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';
import { HeaderComponent } from '../../../shared/header/header.component';
import { AdminService } from '../../../core/services/admin.service';
import { UserService } from '../../../core/services/user.service';
import { CepService } from '../../../core/services/cep.service';
import { ServiceType, Priority } from '../../../core/models/enums';

@Component({
  selector: 'app-admin-solicitation-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatStepperModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    HeaderComponent
  ],
  templateUrl: './admin-solicitation-form.component.html',
  styleUrls: ['./admin-solicitation-form.component.scss']
})
export class AdminSolicitationFormComponent implements OnInit {
  @ViewChild('stepper') stepper!: MatStepper;

  private fb = inject(FormBuilder);
  private adminService = inject(AdminService);
  private userService = inject(UserService);
  private cepService = inject(CepService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  isEditMode = false;
  solicitationId: string | null = null;
  isLoading = false;
  isSubmitting = false;
  isSearchingCep = false;
  clients: any[] = [];
  selectedClientName: string = '';

  serviceTypes = Object.values(ServiceType);
  priorities = Object.values(Priority);

  // Step 0 - Cliente (apenas para criação)
  clientForm = this.fb.group({
    clientId: ['', [Validators.required]]
  });

  step1Form = this.fb.group({
    serviceType: ['', [Validators.required]],
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    description: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(1000)]]
  });

  step2Form = this.fb.group({
    cep: ['', [Validators.required, Validators.pattern(/^\d{5}-?\d{3}$/)]],
    number: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(20)]],
    complement: ['', [Validators.maxLength(100)]],
    street: [{ value: '', disabled: true }],
    neighborhood: [{ value: '', disabled: true }],
    city: [{ value: '', disabled: true }],
    state: [{ value: '', disabled: true }]
  });

  step3Form = this.fb.group({
    priority: ['', [Validators.required]],
    preferredDate: ['', [Validators.required]],
    estimatedValue: ['', [Validators.required, Validators.min(0)]],
    termsAccepted: [false, [Validators.requiredTrue]]
  });

  selectedIndex = 0;

  ngOnInit(): void {
    this.loadClients();
    this.solicitationId = this.route.snapshot.paramMap.get('id');

    if (this.solicitationId) {
      this.isEditMode = true;
      this.loadSolicitation();
    } else {
      this.isEditMode = false;
      this.selectedIndex = 0;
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
    this.adminService.getSolicitation(this.solicitationId!).subscribe({
      next: (data) => {
        this.isLoading = false;
        this.populateForms(data);

        const step = data.currentStep || 0;
        this.selectedIndex = step;

        setTimeout(() => {
          if (this.stepper) {
            this.stepper.selectedIndex = step;
          }
        }, 100);
      },
      error: (err) => {
        this.isLoading = false;
        this.toastr.error('Erro ao carregar solicitação');
        console.error(err);
        this.router.navigate(['/admin/solicitations']);
      }
    });
  }

  populateForms(data: any): void {
    // Cliente
    this.clientForm.patchValue({
      clientId: data.clientId
    });

    // Atualizar nome do cliente
    const client = this.clients.find(c => c.id === data.clientId);
    this.selectedClientName = client?.name || data.clientId || '';

    // Step 1
    this.step1Form.patchValue({
      serviceType: data.serviceType || '',
      title: data.title || '',
      description: data.description || ''
    });

    // Step 2
    const cep = data.cep ? `${data.cep.substring(0, 5)}-${data.cep.substring(5)}` : '';
    this.step2Form.patchValue({
      cep: cep,
      number: data.number || '',
      complement: data.complement || '',
      street: data.street || '',
      neighborhood: data.neighborhood || '',
      city: data.city || '',
      state: data.state || ''
    });

    if (data.street) {
      this.step2Form.get('street')?.enable();
      this.step2Form.get('neighborhood')?.enable();
      this.step2Form.get('city')?.enable();
      this.step2Form.get('state')?.enable();
    }

    // Step 3
    this.step3Form.patchValue({
      priority: data.priority || '',
      preferredDate: data.preferredDate || '',
      estimatedValue: data.estimatedValue || '',
      termsAccepted: data.termsAccepted || false
    });
  }

  searchCep(): void {
    const cepControl = this.step2Form.get('cep');
    const cep = cepControl?.value;

    if (!cep || cep.replace(/\D/g, '').length < 8) {
      this.toastr.warning('Digite um CEP válido com 8 dígitos');
      return;
    }

    this.isSearchingCep = true;
    const cepLimpo = cep.replace(/\D/g, '');

    this.cepService.buscarCep(cepLimpo).subscribe({
      next: (response) => {
        this.isSearchingCep = false;

        if (response.erro) {
          this.toastr.error('CEP não encontrado. Verifique o número digitado.');
          return;
        }

        this.step2Form.patchValue({
          street: response.logradouro || '',
          neighborhood: response.bairro || '',
          city: response.localidade || '',
          state: response.uf || ''
        });

        this.step2Form.get('street')?.enable();
        this.step2Form.get('neighborhood')?.enable();
        this.step2Form.get('city')?.enable();
        this.step2Form.get('state')?.enable();

        this.toastr.success('CEP encontrado! Dados preenchidos automaticamente.');
      },
      error: (err) => {
        this.isSearchingCep = false;
        this.toastr.error('Erro ao buscar CEP. Tente novamente.');
        console.error('Erro ao buscar CEP:', err);
      }
    });
  }

  goToStep(step: number): void {
    this.selectedIndex = step;
    if (this.stepper) {
      this.stepper.selectedIndex = step;
    }
  }

  // ============ MÉTODOS AUXILIARES PARA O TEMPLATE ============

  /**
   * Obtém o nome do cliente pelo ID
   */
  getClientName(clientId: string): string {
    if (!clientId) return '-';
    const client = this.clients.find(c => c.id === clientId);
    return client?.name || clientId;
  }

  /**
   * Obtém o nome do cliente selecionado no formulário
   */
  getSelectedClientName(): string {
    const clientId = this.clientForm.get('clientId')?.value;
    if (!clientId) return '-';
    const client = this.clients.find(c => c.id === clientId);
    return client?.name || clientId;
  }

  /**
   * Obtém o nome do cliente para exibição no resumo
   */
  getClientNameForSummary(): string {
    if (this.isEditMode) {
      return this.selectedClientName || '-';
    }
    return this.getSelectedClientName();
  }

  /**
   * Verifica se o formulário de cliente é válido
   */
  isClientFormValid(): boolean {
    return this.clientForm.get('clientId')?.valid || false;
  }

  /**
   * Verifica se o Step 1 está completo
   */
  isStep1Complete(): boolean {
    return this.step1Form.valid;
  }

  /**
   * Verifica se o Step 2 está completo
   */
  isStep2Complete(): boolean {
    return this.step2Form.valid;
  }

  /**
   * Verifica se o Step 3 está completo
   */
  isStep3Complete(): boolean {
    return this.step3Form.valid;
  }

  // ============ MÉTODOS DE SALVAMENTO ============

  saveStep1(): void {
    if (this.step1Form.invalid) {
      this.toastr.warning('Preencha todos os campos do Step 1');
      return;
    }

    this.isSubmitting = true;

    const data = {
      serviceType: this.step1Form.get('serviceType')?.value as ServiceType,
      title: this.step1Form.get('title')?.value as string,
      description: this.step1Form.get('description')?.value as string
    };

    if (this.isEditMode) {
      this.adminService.updateSolicitation(this.solicitationId!, data).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.toastr.success('Step 1 salvo com sucesso!');
          this.goToStep(1);
        },
        error: (err) => {
          this.isSubmitting = false;
          this.toastr.error(err.error?.message || 'Erro ao salvar Step 1');
        }
      });
    } else {
      const clientId = this.clientForm.get('clientId')?.value;
      if (!clientId) {
        this.isSubmitting = false;
        this.toastr.warning('Selecione um cliente');
        return;
      }

      this.adminService.createSolicitation({
        clientId,
        ...data,
        submitDirectly: false
      }).subscribe({
        next: (response) => {
          this.solicitationId = response.id;
          this.isEditMode = true;
          this.isSubmitting = false;
          this.toastr.success('Step 1 salvo com sucesso!');
          this.goToStep(1);
        },
        error: (err) => {
          this.isSubmitting = false;
          this.toastr.error(err.error?.message || 'Erro ao criar solicitação');
        }
      });
    }
  }

  saveStep2(): void {
    if (this.step2Form.invalid) {
      this.toastr.warning('Preencha todos os campos obrigatórios do Step 2');
      return;
    }

    this.isSubmitting = true;

    const data = {
      cep: this.step2Form.get('cep')?.value as string,
      number: this.step2Form.get('number')?.value as string,
      complement: this.step2Form.get('complement')?.value as string || '',
      street: this.step2Form.get('street')?.value as string || '',
      neighborhood: this.step2Form.get('neighborhood')?.value as string || '',
      city: this.step2Form.get('city')?.value as string || '',
      state: this.step2Form.get('state')?.value as string || ''
    };

    this.adminService.updateSolicitation(this.solicitationId!, data).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.toastr.success('Step 2 salvo com sucesso!');
        this.goToStep(2);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.toastr.error(err.error?.message || 'Erro ao salvar Step 2');
      }
    });
  }

  saveStep3(): void {
    if (this.step3Form.invalid) {
      this.toastr.warning('Preencha todos os campos do Step 3');
      return;
    }

    const priority = this.step3Form.get('priority')?.value as Priority;
    const estimatedValue = this.step3Form.get('estimatedValue')?.value as unknown as number;

    if (priority === 'HIGH' && estimatedValue < 100) {
      this.toastr.warning('Para prioridade HIGH, o valor estimado deve ser >= 100');
      return;
    }

    this.isSubmitting = true;

    const data = {
      priority: priority,
      preferredDate: this.step3Form.get('preferredDate')?.value as string,
      estimatedValue: estimatedValue,
      termsAccepted: this.step3Form.get('termsAccepted')?.value as boolean
    };

    this.adminService.updateSolicitation(this.solicitationId!, data).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.toastr.success('Step 3 salvo com sucesso!');
        this.goToStep(3);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.toastr.error(err.error?.message || 'Erro ao salvar Step 3');
      }
    });
  }

  submitSolicitation(): void {
    if (this.selectedIndex < 3) {
      this.toastr.warning('Complete todos os steps antes de enviar');
      return;
    }

    if (!confirm('Deseja enviar esta solicitação para análise?')) return;

    this.isSubmitting = true;
    this.adminService.submitSolicitation(this.solicitationId!).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.toastr.success('Solicitação enviada para análise com sucesso!');
        this.router.navigate(['/admin/solicitations']);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.toastr.error(err.error?.message || 'Erro ao enviar solicitação');
        console.error(err);
      }
    });
  }

  isStepComplete(step: number): boolean {
    return this.selectedIndex >= step;
  }

  previousStep(): void {
    if (this.selectedIndex > 0) {
      this.goToStep(this.selectedIndex - 1);
    }
  }

  hasError(field: string): boolean {
    const control = this.clientForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getErrorMessage(field: string): string {
    const control = this.clientForm.get(field);
    if (!control) return '';

    if (control.hasError('required')) {
      return 'Campo obrigatório';
    }
    return 'Campo inválido';
  }
}
