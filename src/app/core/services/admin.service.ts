import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { EmployeeResponse, CreateEmployeeRequest } from '../models/employee.model';

export interface MessageResponse {
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = `${environment.apiUrl}/api/admin`;

  constructor(private http: HttpClient) {}

  getEmployees(): Observable<EmployeeResponse[]> {
    return this.http.get<EmployeeResponse[]>(`${this.apiUrl}/employees`);
  }

  createEmployee(request: CreateEmployeeRequest): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${this.apiUrl}/employees`, request);
  }

  resetPassword(userId: number): Observable<MessageResponse> {
    return this.http.put<MessageResponse>(`${this.apiUrl}/users/${userId}/reset-password`, {});
  }

  toggleActive(userId: number): Observable<MessageResponse> {
    return this.http.put<MessageResponse>(`${this.apiUrl}/users/${userId}/toggle-active`, {});
  }
}
