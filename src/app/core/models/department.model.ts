export interface Department {
  id: number;
  name: string;
  description: string;
  status: boolean;
}

export interface DepartmentRequest {
  name: string;
  description: string;
  status: boolean;
}