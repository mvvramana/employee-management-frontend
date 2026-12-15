import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { DepartmentService } from '../../../core/services/department.service';
import { Department } from '../../../core/models/department.model';
import { LoggerService } from '../../../core/services/logger.service';

@Component({
  selector: 'app-department-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './department-list.component.html',
  styleUrl: './department-list.component.css'
})
export class DepartmentListComponent implements OnInit {

  departments: Department[] = [];
  loading = false;
  errorMessage = '';

  constructor(
    private departmentService: DepartmentService,
    private logger: LoggerService
  ) {}

  ngOnInit(): void {
    this.loadDepartments();
  }

  loadDepartments(): void {
    this.loading = true;
    this.errorMessage = '';

    this.logger.info('Loading departments');

    this.departmentService.getAllDepartments().subscribe({
      next: (response) => {
        this.loading = false;
        this.departments = response.data || [];

        this.logger.info('Departments loaded successfully', {
          count: this.departments.length
        });
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = error.error?.message || 'Unable to load departments';

        this.logger.error('Failed to load departments', {
          status: error.status,
          message: this.errorMessage
        });
      }
    });
  }

  deleteDepartment(id: number): void {

    if (!confirm('Are you sure you want to delete this department?')) {
      return;
    }

    this.logger.info('Deleting department', { id });

    this.departmentService.deleteDepartment(id).subscribe({
      next: () => {
        this.logger.info('Department deleted successfully', { id });
        this.loadDepartments();
      },
      error: (error) => {
        this.logger.error('Failed to delete department', {
          id,
          status: error.status
        });

        this.errorMessage = error.error?.message || 'Unable to delete department';
      }
    });
  }
}