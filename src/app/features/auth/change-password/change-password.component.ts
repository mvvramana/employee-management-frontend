import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { LoggerService } from '../../../core/services/logger.service';

import { ChangePasswordRequest } from '../../../core/models/auth.model';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.css'
})
export class ChangePasswordComponent {

  passwordData: ChangePasswordRequest = {
    currentPassword: '',
    newPassword: ''
  };

  confirmPassword = '';

  loading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private authService: AuthService,
    private logger: LoggerService,
    private router: Router
  ) {}

  onSubmit(): void {

    if (this.loading) return;

    this.errorMessage = '';
    this.successMessage = '';

    if (this.passwordData.newPassword !== this.confirmPassword) {
      this.errorMessage = 'New password and confirm password do not match.';
      return;
    }

    if (this.passwordData.newPassword.length < 8 ||
        this.passwordData.newPassword.length > 100) {
      this.errorMessage = 'New password must contain 8 to 100 characters.';
      return;
    }

    if (this.passwordData.currentPassword === this.passwordData.newPassword) {
      this.errorMessage = 'New password must be different from current password.';
      return;
    }

    this.loading = true;

    this.authService.changePassword(this.passwordData).subscribe({

      next: (response) => {

        this.loading = false;

        if (response.success) {

          this.successMessage = response.message || 'Password changed successfully.';

          this.logger.info('Password changed successfully');

          this.passwordData = {
            currentPassword: '',
            newPassword: ''
          };

          this.confirmPassword = '';

        } else {
          this.errorMessage = response.message || 'Unable to change password.';
          this.logger.warn('Change password failed', response.message);
        }
      },

      error: (error) => {

        this.loading = false;

        this.errorMessage =
          error.error?.message || 'Unable to change password. Please try again.';

        this.logger.error('Change password API failed', {
          status: error.status,
          message: this.errorMessage
        });
      }
    });
  }
}