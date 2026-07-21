import { Component, inject, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ToastrService } from 'ngx-toastr';
import { AdminService, CreateUserRequest, UpdateUserRequest } from '../../../core/services/admin.service';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.scss']
})
export class UserFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private adminService = inject(AdminService);
  private dialogRef = inject(MatDialogRef<UserFormComponent>);
  private toastr = inject(ToastrService);
  @Inject(MAT_DIALOG_DATA) public data: any;

  isLoading = false;

  userForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.minLength(6)]],
    role: ['', [Validators.required]]
  });

  ngOnInit(): void {
    if (this.data) {
      this.userForm.patchValue({
        name: this.data.name,
        email: this.data.email,
        role: this.data.role
      });
      // Remover validação de senha para edição
      this.userForm.get('password')?.clearValidators();
      this.userForm.get('password')?.updateValueAndValidity();
    }
  }

  onSubmit(): void {
    if (this.userForm.invalid) return;

    this.isLoading = true;
    const formValue = this.userForm.value;

    // Criar objeto com valores não nulos
    const formData: any = {};
    if (formValue.name) formData.name = formValue.name;
    if (formValue.email) formData.email = formValue.email;
    if (formValue.role) formData.role = formValue.role;
    if (formValue.password) formData.password = formValue.password;

    if (this.data) {
      // EDITAR - enviar apenas campos preenchidos
      const updateData: UpdateUserRequest = {
        name: formData.name,
        email: formData.email,
        role: formData.role as any,
        enabled: this.data.enabled
      };
      if (formData.password) {
        updateData.password = formData.password;
      }

      this.adminService.updateUser(this.data.id, updateData).subscribe({
        next: () => {
          this.isLoading = false;
          this.toastr.success('Usuário atualizado com sucesso!');
          this.dialogRef.close(true);
        },
        error: (err) => {
          this.isLoading = false;
          this.toastr.error(err.error?.message || 'Erro ao atualizar usuário');
        }
      });
    } else {
      // CRIAR
      const createData: CreateUserRequest = {
        name: formData.name || '',
        email: formData.email || '',
        password: formData.password || '',
        role: formData.role || ''
      };

      this.adminService.createUser(createData).subscribe({
        next: () => {
          this.isLoading = false;
          this.toastr.success('Usuário criado com sucesso!');
          this.dialogRef.close(true);
        },
        error: (err) => {
          this.isLoading = false;
          this.toastr.error(err.error?.message || 'Erro ao criar usuário');
        }
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}
