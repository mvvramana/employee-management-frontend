import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { LoggerService } from '../../../core/services/logger.service';
import { ResetPasswordRequest } from '../../../core/models/auth.model';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.css'
})
export class ResetPasswordComponent implements OnInit {

  token = '';
  newPassword = '';
  confirmPassword = '';

  loading = false;
  errorMessage = '';
  successMessage = '';
  invalidToken = false;
  submitted = false;

  constructor(
    private authService: AuthService,
    private route: ActivatedRoute,
    private logger: LoggerService
  ) {}

  ngOnInit(): void {

    this.token = this.route.snapshot.queryParamMap.get('token') || '';

    if (!this.token) {
      this.invalidToken = true;
      this.errorMessage = 'Invalid or missing password reset token.';

      this.logger.warn('Password reset page opened without token');
    }
  }

  onSubmit(): void {

    if (this.loading || this.invalidToken || this.submitted) return;

    this.errorMessage = '';
    this.successMessage = '';

    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage = 'New password and confirm password do not match.';
      return;
    }

    if (this.newPassword.length < 8 || this.newPassword.length > 100) {
      this.errorMessage = 'Password must contain between 8 and 100 characters.';
      return;
    }

    const request: ResetPasswordRequest = {
      token: this.token,
      newPassword: this.newPassword
    };

    this.loading = true;

    this.authService.resetPassword(request).subscribe({

      next: (response) => {
        this.loading = false;

        if (response.success) {

          this.successMessage = response.message ||
            'Password reset successfully. Please login with your new password.';

          this.submitted = true;
          this.newPassword = '';
          this.confirmPassword = '';

          this.logger.info('Password reset completed successfully');

        } else {
          this.errorMessage = response.message;
        }
      },

      error: (error) => {
        this.loading = false;

        this.errorMessage =
          error.error?.message ||
          'Unable to reset password. The reset link may be invalid or expired.';

        this.logger.error('Password reset failed', {
          status: error.status,
          message: this.errorMessage
        });
      }
    });
  }
}
