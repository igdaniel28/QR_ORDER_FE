export interface EmployeeResponse {
  userId: number;
  fullName: string;
  userName: string;
  role: 'CASHIER' | 'SERVER' | 'CHEF' | 'OWNER';
  isActive: boolean;
}

export interface CreateEmployeeRequest {
  userName: string;
  fullName: string;
  role: 'CASHIER' | 'SERVER' | 'CHEF';
}
