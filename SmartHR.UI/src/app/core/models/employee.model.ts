export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  hireDate: string;
  salary: number;
  position: string;
  departmentId: string;
  departmentName: string;
  performanceScore?: number | null;
  isActive: boolean;
}

export interface CreateEmployeeRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  hireDate: string;
  salary: number;
  position: string;
  departmentId: string;
  performanceScore?: number | null;
  isActive: boolean;
}

export interface Department {
  id: string;
  name: string;
  budget: number;
  isActive: boolean;
}

export interface UpdateEmployeeRequest {
  firstName: string;
  lastName: string;
  departmentId: string;
  position: string;
  isActive: boolean;
}
