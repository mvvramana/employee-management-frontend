export interface Designation {
  id: number;
  name: string;
  description: string;
  status: boolean;
}

export interface DesignationRequest {
  name: string;
  description: string;
  status: boolean;
}
