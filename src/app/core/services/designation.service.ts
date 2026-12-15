import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/auth.model';
import { Designation, DesignationRequest } from '../models/designation.model';

@Injectable({
  providedIn: 'root'
})
export class DesignationService {

  private readonly apiUrl = `${environment.apiUrl}/designations`;

  constructor(private http: HttpClient) {}

  getAllDesignations(): Observable<ApiResponse<Designation[]>> {
    return this.http.get<ApiResponse<Designation[]>>(this.apiUrl);
  }

  getDesignationById(id: number): Observable<ApiResponse<Designation>> {
    return this.http.get<ApiResponse<Designation>>(`${this.apiUrl}/${id}`);
  }

  createDesignation(request: DesignationRequest): Observable<ApiResponse<Designation>> {
    return this.http.post<ApiResponse<Designation>>(this.apiUrl, request);
  }

  updateDesignation(id: number, request: DesignationRequest): Observable<ApiResponse<Designation>> {
    return this.http.put<ApiResponse<Designation>>(`${this.apiUrl}/${id}`, request);
  }

  deleteDesignation(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }
}
