
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/auth.model';
import { Department, DepartmentRequest } from '../models/department.model';
import { LoggerService } from './logger.service';

@Injectable({
  providedIn: 'root'
})
export class DepartmentService {

  private readonly apiUrl = `${environment.apiUrl}/departments`;

  constructor(
    private http: HttpClient,
    private logger: LoggerService
  ) {}

  getAllDepartments(): Observable<ApiResponse<Department[]>> {
    return this.http.get<ApiResponse<Department[]>>(this.apiUrl).pipe(
      tap(response => {
        this.logger.info('Departments fetched successfully', {
          count: response.data?.length
        });
      })
    );
  }

  getDepartmentById(id: number): Observable<ApiResponse<Department>> {
    return this.http.get<ApiResponse<Department>>(`${this.apiUrl}/${id}`);
  }

  createDepartment(request: DepartmentRequest): Observable<ApiResponse<Department>> {
    return this.http.post<ApiResponse<Department>>(this.apiUrl, request);
  }

  updateDepartment(
    id: number,
    request: DepartmentRequest
  ): Observable<ApiResponse<Department>> {
    return this.http.put<ApiResponse<Department>>(`${this.apiUrl}/${id}`, request);
  }

  deleteDepartment(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }
}
