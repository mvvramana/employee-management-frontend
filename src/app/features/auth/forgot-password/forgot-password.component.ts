
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { LoggerService } from '../../../core/services/logger.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.css'
})
export class ForgotPasswordComponent {

  email = '';
  loading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private authService: AuthService,
    private logger: LoggerService
  ) {}

  onSubmit(): void {

    if (this.loading) return;

    this.errorMessage = '';
    this.successMessage = '';

    const request = {
      email: this.email.trim()
    };

    this.loading = true;

    this.authService.forgotPassword(request).subscribe({

      next: (response) => {
        this.loading = false;

        if (response.success) {
          this.successMessage = response.message;

          this.logger.info('Forgot password request submitted');
        } else {
          this.errorMessage = response.message;
        }
      },

      error: (error) => {
        this.loading = false;

        this.errorMessage =
          error.error?.message || 'Unable to process password reset request.';

        this.logger.error('Forgot password request failed', {
          status: error.status,
          message: this.errorMessage
        });
      }
    });
  }
}
