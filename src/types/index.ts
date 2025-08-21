export interface Mechanic {
  id: string;
  name: string;
  teamId?: string;
}

export interface Team {
  id:string;
  name: string;
  color: string;
}

export interface Column {
  id: string;
  title: string;
  mechanicIds: string[];
  carInfo?: string;
}

export interface WorkshopState {
  mechanics: Record<string, Mechanic>;
  teams: Record<string, Team>;
  columns: Record<string, Column>;
}
