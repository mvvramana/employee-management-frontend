import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';

import { DesignationService } from '../../../core/services/designation.service';
import { Designation } from '../../../core/models/designation.model';
import { LoggerService } from '../../../core/services/logger.service';

@Component({
  selector: 'app-designation-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './designation-list.component.html',
  styleUrl: './designation-list.component.css'
})
export class DesignationListComponent implements OnInit {

  designations: Designation[] = [];
  loading = false;
  errorMessage = '';

  constructor(
    private designationService: DesignationService,
    private logger: LoggerService
  ) {}

  ngOnInit(): void {
    this.loadDesignations();
  }

  loadDesignations(): void {
    this.loading = true;
    this.errorMessage = '';

    this.designationService.getAllDesignations().subscribe({
      next: (response) => {
        this.loading = false;

        if (response.success) {
          this.designations = response.data ?? [];
        } else {
          this.errorMessage = response.message;
        }
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Unable to load designations';

        this.logger.error('Designation loading failed', {
          status: error.status,
          message: this.errorMessage
        });
      }
    });
  }

  deleteDesignation(id: number): void {
    const confirmed = confirm('Are you sure you want to delete this designation?');

    if (!confirmed) return;

    this.designationService.deleteDesignation(id).subscribe({
      next: (response) => {
        if (response.success) {
          this.logger.info('Designation deleted successfully', { id });
          this.loadDesignations();
        } else {
          this.errorMessage = response.message;
        }
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to delete designation';

        this.logger.error('Designation deletion failed', {
          id,
          status: error.status
        });
      }
    });
  }
}

