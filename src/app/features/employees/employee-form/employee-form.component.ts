
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';

import { EmployeeService } from '../../../core/services/employee.service';
import { DepartmentService } from '../../../core/services/department.service';
import { DesignationService } from '../../../core/services/designation.service';
import { Employee, EmployeeRequest } from '../../../core/models/employee.model';
import { Department } from '../../../core/models/department.model';
import { Designation } from '../../../core/models/designation.model';
import { LoggerService } from '../../../core/services/logger.service';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './employee-form.component.html',
  styleUrl: './employee-form.component.css'
})
export class EmployeeFormComponent implements OnInit {

  employeeId: number | null = null;
  isEditMode = false;
  loading = false;
  errorMessage = '';

  departments: Department[] = [];
  designations: Designation[] = [];
  filteredDesignations: Designation[] = [];
  managers: Employee[] = [];

  employee: EmployeeRequest = this.createEmptyEmployee();

  constructor(
    private employeeService: EmployeeService,
    private departmentService: DepartmentService,
    private designationService: DesignationService,
    private route: ActivatedRoute,
    private router: Router,
    private logger: LoggerService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.employeeId = Number(id);
      this.isEditMode = true;
    }

    this.loadFormData();
  }

  private createEmptyEmployee(): EmployeeRequest {
    return {
      employeeCode: '',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      joiningDate: '',
      status: 'ACTIVE',
      departmentId: 0,
      designationId: 0,
      managerId: null
    };
  }

  loadFormData(): void {
    this.loading = true;

    const requests = {
      departments: this.departmentService.getAllDepartments(),
      designations: this.designationService.getAllDesignations(),
      employees: this.employeeService.getAllEmployees()
    };

    forkJoin(requests).subscribe({
      next: (response) => {

        this.departments = (response.departments.data ?? [])
          .filter(department => department.status);

        this.designations = (response.designations.data ?? [])
          .filter(designation => designation.status);

        this.managers = (response.employees.data ?? [])
          .filter(employee =>
            employee.status === 'ACTIVE' &&
            employee.id !== this.employeeId
          );

        if (this.isEditMode && this.employeeId !== null) {
          this.loadEmployee(this.employeeId);
        } else {
          this.loading = false;
        }
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Unable to load form data';

        this.logger.error('Employee form data loading failed', {
          status: error.status,
          message: this.errorMessage
        });
      }
    });
  }

  onDepartmentChange(): void {

    this.filteredDesignations = this.designations.filter(
      designation =>
        designation.departmentId === this.employee.departmentId
    );

    // Reset designation when department changes
    this.employee.designationId = 0;

    this.logger.info('Department changed', {
      departmentId: this.employee.departmentId,
      availableDesignations: this.filteredDesignations.length
    });
  }

  loadEmployee(id: number): void {

    this.employeeService.getEmployeeById(id).subscribe({
      next: (response) => {
        this.loading = false;

        if (response.success && response.data) {

          const data = response.data;

          this.employee = {
            employeeCode: data.employeeCode,
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            phone: data.phone ?? '',
            joiningDate: data.joiningDate,
            departmentId: data.departmentId,
            designationId: data.designationId,
            managerId: data.managerId,
            status: data.status
          };

          // Load designations belonging to selected department
          this.filteredDesignations = this.designations.filter(
            designation =>
              designation.departmentId === data.departmentId
          );

        } else {
          this.errorMessage = response.message;
        }
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Unable to load employee';

        this.logger.error('Employee details loading failed', {
          id,
          status: error.status
        });
      }
    });
  }

  onSubmit(): void {

    if (this.loading) return;

    this.errorMessage = '';
    this.loading = true;

    const request: EmployeeRequest = {
      ...this.employee,
      employeeCode: this.employee.employeeCode.trim(),
      firstName: this.employee.firstName.trim(),
      lastName: this.employee.lastName.trim(),
      email: this.employee.email.trim(),
      phone: this.employee.phone.trim() || '',
      managerId: this.employee.managerId || null
    };

    const request$ = this.isEditMode && this.employeeId !== null
      ? this.employeeService.updateEmployee(this.employeeId, request)
      : this.employeeService.createEmployee(request);

    request$.subscribe({
      next: (response) => {
        this.loading = false;

        if (response.success) {

          this.logger.info(
            this.isEditMode
              ? 'Employee updated successfully'
              : 'Employee created successfully'
          );

          this.router.navigate(['/employees']);

        } else {
          this.errorMessage = response.message;
        }
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Unable to save employee';

        this.logger.error('Employee save failed', {
          status: error.status,
          message: this.errorMessage
        });
      }
    });
  }
}
