import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { LoggerService } from '../../core/services/logger.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css'
})
export class MainLayoutComponent {

  username = '';
  roles: string[] = [];

  constructor(
    public authService: AuthService,
    private router: Router,
    private logger: LoggerService
  ) {
    this.username = this.authService.getUsername() || '';
    this.roles = this.authService.getRoles();
  }

  logout(): void {
    this.logger.info('User logout initiated', {
      username: this.username
    });

    this.authService.logout();
  }
}