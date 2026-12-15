import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

import { DepartmentService } from '../../../core/services/department.service';
import { DepartmentRequest } from '../../../core/models/department.model';
import { LoggerService } from '../../../core/services/logger.service';

@Component({
  selector: 'app-department-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './department-form.component.html',
  styleUrl: './department-form.component.css'
})
export class DepartmentFormComponent implements OnInit {

  departmentId: number | null = null;
  isEditMode = false;
  loading = false;
  errorMessage = '';

  department: DepartmentRequest = {
    name: '',
    description: '',
    status: true
  };

  constructor(
    private departmentService: DepartmentService,
    private route: ActivatedRoute,
    private router: Router,
    private logger: LoggerService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.departmentId = Number(id);
      this.isEditMode = true;
      this.loadDepartment(this.departmentId);
    }
  }

  loadDepartment(id: number): void {
    this.loading = true;

    this.departmentService.getDepartmentById(id).subscribe({
      next: (response) => {
        this.loading = false;

        if (response.success && response.data) {
          this.department = {
            name: response.data.name,
            description: response.data.description,
            status: response.data.status
          };
        } else {
          this.errorMessage = response.message;
        }
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Unable to load department';

        this.logger.error('Department loading failed', {
          status: error.status,
          message: this.errorMessage
        });
      }
    });
  }

  onSubmit(): void {
    if (this.loading) return;

    this.errorMessage = '';
    this.loading = true;

    const request: DepartmentRequest = {
      name: this.department.name.trim(),
      description: this.department.description.trim(),
      status: this.department.status
    };

    const request$ = this.isEditMode && this.departmentId !== null
      ? this.departmentService.updateDepartment(this.departmentId, request)
      : this.departmentService.createDepartment(request);

    request$.subscribe({
      next: (response) => {
        this.loading = false;

        if (response.success) {
          this.logger.info(
            this.isEditMode
              ? 'Department updated successfully'
              : 'Department created successfully'
          );

          this.router.navigate(['/departments']);
        } else {
          this.errorMessage = response.message;
        }
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Unable to save department';

        this.logger.error('Department save failed', {
          status: error.status,
          message: this.errorMessage
        });
      }
    });
  }
}
