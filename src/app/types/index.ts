export type OrderStatus = 'created' | 'assigned' | 'in_progress' | 'completed' | 'closed';
export type Priority = 'low' | 'medium' | 'high' | 'emergency';
export type UserRole = 'admin' | 'dispatcher' | 'technician' | 'sales' | 'client';

export interface Equipment {
  id: string;
  name: string;
  serialNumber: string;
  warrantyExpiry: string;
  status: 'available' | 'deployed' | 'maintenance' | 'recovered';
  location?: string;
}

export interface Client {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  coordinates?: { lat: number; lng: number };
}

export interface Technician {
  id: string;
  name: string;
  phone: string;
  email: string;
  skills: string[];
  available: boolean;
}

export interface ChecklistItem {
  id: string;
  task: string;
  completed: boolean;
  notes?: string;
  timestamp?: string;
}

export interface Photo {
  id: string;
  url: string;
  caption: string;
  timestamp: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  client: Client;
  technician?: Technician;
  status: OrderStatus;
  priority: Priority;
  createdAt: string;
  scheduledDate?: string;
  completedAt?: string;
  equipmentRequired: Equipment[];
  checklist: ChecklistItem[];
  photos: Photo[];
  notes: string;
  signature?: string;
  signedBy?: string;
  revenueLinked?: number;
  siteAddress: string;
}

export interface DashboardStats {
  ordersCompleted: number;
  ordersPending: number;
  ordersInProgress: number;
  monthlyRevenue: number;
  avgDeploymentTime: number; // in hours
  reworkPercentage: number;
  mttr: number; // mean time to resolve in hours
}

export interface AuditLog {
  id: string;
  orderId: string;
  action: string;
  actor: string;
  timestamp: string;
  details?: string;
}
