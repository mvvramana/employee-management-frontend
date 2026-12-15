import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { EmployeeService } from '../../../core/services/employee.service';
import { Employee } from '../../../core/models/employee.model';
import { LoggerService } from '../../../core/services/logger.service';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './employee-list.component.html',
  styleUrl: './employee-list.component.css'
})
export class EmployeeListComponent implements OnInit {

  employees: Employee[] = [];
  searchText = '';
  loading = false;
  errorMessage = '';

  constructor(
    private employeeService: EmployeeService,
    private logger: LoggerService
  ) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  get filteredEmployees(): Employee[] {
    const search = this.searchText.trim().toLowerCase();

    if (!search) {
      return this.employees;
    }

    return this.employees.filter(employee =>
      [
        employee.employeeCode,
        employee.firstName,
        employee.lastName,
        employee.email,
        employee.departmentName,
        employee.designationName
      ].some(value => value?.toLowerCase().includes(search))
    );
  }

  loadEmployees(): void {
    this.loading = true;
    this.errorMessage = '';

    this.employeeService.getAllEmployees().subscribe({
      next: (response) => {
        this.loading = false;

        if (response.success) {
          this.employees = response.data ?? [];
          this.logger.info('Employees loaded successfully', {
            count: this.employees.length
          });
        } else {
          this.errorMessage = response.message;
        }
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Unable to load employees';

        this.logger.error('Employee loading failed', {
          status: error.status,
          message: this.errorMessage
        });
      }
    });
  }

  deleteEmployee(id: number): void {
    const confirmed = confirm(
      'Are you sure you want to delete this employee?'
    );

    if (!confirmed) return;

    this.employeeService.deleteEmployee(id).subscribe({
      next: (response) => {
        if (response.success) {
          this.logger.info('Employee deleted successfully', { id });
          this.loadEmployees();
        } else {
          this.errorMessage = response.message;
        }
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to delete employee';

        this.logger.error('Employee deletion failed', {
          id,
          status: error.status
        });
      }
    });
  }
}
