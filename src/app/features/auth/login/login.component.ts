import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { LoggerService } from '../../../core/services/logger.service';

import { AuthService } from '../../../core/services/auth.service';
import { AuthRequest } from '../../../core/models/auth.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  loginData: AuthRequest = {
    username: '',
    password: ''
  };

  loading = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private logger: LoggerService
  ) { }

  onLogin(): void {

    if (this.loading) return;

    this.loading = true;
    this.errorMessage = '';

    this.logger.info('Login attempt started');

    this.authService.login(this.loginData).subscribe({

      next: (response) => {

        this.loading = false;

        if (response.success) {

          this.logger.info('Login successful', {
            username: response.data.username,
            roles: response.data.roles
          });

          this.router.navigate(['/dashboard']);

        } else {

          this.logger.warn('Login failed', response.message);
          this.errorMessage = response.message;
        }
      },

      error: (error) => {

        this.loading = false;

        this.logger.error('Login API request failed', {
          status: error.status,
          message: error.error?.message
        });

        this.errorMessage =
          error.error?.message || 'Invalid username or password';
      }
    });
  }
}