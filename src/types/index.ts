// Types based on Prisma models for the Church Management System

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: Role;
  zoneId?: number;
  createdAt: Date;
  updatedAt: Date;
  
  // Relations
  zone?: Zone;
  eventRegistrations?: EventRegistration[];
  harvests?: HarvestRecord[];
  followups?: HarvestRecord[];
  createdEvents?: Event[];
  cellsLed?: Cell[];
  zonesLed?: Zone[];
  qrTokens?: QRCodeToken[];
}

export interface Zone {
  id: number;
  name: string;
  leaderId?: number;
  
  // Relations
  leader?: User;
  cells?: Cell[];
  users?: User[];
  weeklyReports?: WeeklyReport[];
}

export interface Cell {
  id: number;
  name: string;
  zoneId: number;
  leaderId?: number;
  
  // Relations
  zone?: Zone;
  leader?: User;
}

export interface Event {
  id: number;
  name: string;
  description?: string;
  eventDate: Date;
  location: string;
  type: EventType;
  createdById?: number;
  
  // Relations
  createdBy?: User;
  registrations?: EventRegistration[];
}

export interface EventRegistration {
  id: number;
  userId: number;
  eventId: number;
  attended: boolean;
  createdAt: Date;
  
  // Relations
  user?: User;
  event?: Event;
}

export interface HarvestRecord {
  id: number;
  harvesterId: number;
  convertName: string;
  location: string;
  followUpId?: number;
  createdAt: Date;
  
  // Relations
  harvester?: User;
  followUpPerson?: User;
}

export interface WeeklyReport {
  id: number;
  zoneId: number;
  date: Date;
  sundayAtt: number;
  cellAtt: number;
  zoneAtt: number;
  summary?: string;
  
  // Relations
  zone?: Zone;
}

export interface QRCodeToken {
  id: number;
  userId: number;
  qrCode: string;
  token: string;
  expiresAt: Date;
  
  // Relations
  user?: User;
}

export enum Role {
  ADMIN = 'ADMIN',
  LEADER = 'LEADER',
  EVANGELIST = 'EVANGELIST',
  MEMBER = 'MEMBER'
}

export enum EventType {
  YOUTH = 'YOUTH',
  HARVEST = 'HARVEST',
  CHURCH_SERVICE = 'CHURCH_SERVICE',
  OTHER = 'OTHER'
}

// Form types for API requests
export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: Role;
  zoneId?: number;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  phone?: string;
  role?: Role;
  zoneId?: number;
}

export interface CreateEventRequest {
  name: string;
  description?: string;
  eventDate: Date;
  location: string;
  type: EventType;
}

export interface CreateHarvestRecordRequest {
  harvesterId: number;
  convertName: string;
  location: string;
  followUpId?: number;
}

export interface CreateWeeklyReportRequest {
  zoneId: number;
  date: Date;
  sundayAtt: number;
  cellAtt: number;
  zoneAtt: number;
  summary?: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Dashboard statistics
export interface DashboardStats {
  totalUsers: number;
  totalEvents: number;
  totalHarvests: number;
  recentRegistrations: number;
  upcomingEvents: Event[];
  recentHarvests: HarvestRecord[];
}
