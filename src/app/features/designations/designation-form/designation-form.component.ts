
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

import { DesignationService } from '../../../core/services/designation.service';
import { DesignationRequest } from '../../../core/models/designation.model';
import { DepartmentService } from '../../../core/services/department.service';
import { Department } from '../../../core/models/department.model';
import { LoggerService } from '../../../core/services/logger.service';

@Component({
  selector: 'app-designation-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './designation-form.component.html',
  styleUrl: './designation-form.component.css'
})
export class DesignationFormComponent implements OnInit {

  designationId: number | null = null;
  isEditMode = false;
  loading = false;
  errorMessage = '';

  departments: Department[] = [];

  designation: DesignationRequest = {
    name: '',
    description: '',
    status: true,
    departmentId: 0
  };

  constructor(
    private designationService: DesignationService,
    private departmentService: DepartmentService,
    private route: ActivatedRoute,
    private router: Router,
    private logger: LoggerService
  ) {}

  ngOnInit(): void {
    this.loadDepartments();

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.designationId = Number(id);
      this.isEditMode = true;
      this.loadDesignation(this.designationId);
    }
  }

  loadDepartments(): void {

    this.departmentService.getAllDepartments().subscribe({
      next: (response) => {

        if (response.success && response.data) {
          this.departments = response.data.filter(
            department => department.status
          );
        }

      },
      error: (error) => {
        this.logger.error('Department loading failed', {
          status: error.status,
          message: error.error?.message
        });
      }
    });
  }

  loadDesignation(id: number): void {

    this.loading = true;

    this.designationService.getDesignationById(id).subscribe({
      next: (response) => {

        this.loading = false;

        if (response.success && response.data) {

          this.designation = {
            name: response.data.name,
            description: response.data.description,
            status: response.data.status,
            departmentId: response.data.departmentId
          };

        } else {
          this.errorMessage = response.message;
        }
      },
      error: (error) => {

        this.loading = false;

        this.errorMessage =
          error.error?.message || 'Unable to load designation';

        this.logger.error('Designation loading failed', {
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

    const request: DesignationRequest = {
      name: this.designation.name.trim(),
      description: this.designation.description.trim(),
      status: this.designation.status,
      departmentId: this.designation.departmentId
    };

    const request$ = this.isEditMode && this.designationId !== null
      ? this.designationService.updateDesignation(this.designationId, request)
      : this.designationService.createDesignation(request);

    request$.subscribe({
      next: (response) => {

        this.loading = false;

        if (response.success) {

          this.logger.info(
            this.isEditMode
              ? 'Designation updated successfully'
              : 'Designation created successfully'
          );

          this.router.navigate(['/designations']);

        } else {
          this.errorMessage = response.message;
        }
      },
      error: (error) => {

        this.loading = false;

        this.errorMessage =
          error.error?.message || 'Unable to save designation';

        this.logger.error('Designation save failed', {
          status: error.status,
          message: this.errorMessage
        });
      }
    });
  }
}
