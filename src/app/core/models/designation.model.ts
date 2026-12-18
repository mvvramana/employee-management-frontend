export interface Designation {
  id: number;
  name: string;
  description: string;
  status: boolean;
  departmentId: number;
  departmentName?: string;
}

export interface DesignationRequest {
  name: string;
  description: string;
  status: boolean;
  departmentId: number;
  departmentName?: string;
}
