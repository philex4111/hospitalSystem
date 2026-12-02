export interface Patient {
  id: number;
  name: string;
  age: number;
  diagnosis: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  bloodType?: string;
  phone: string;
  email: string;
}

export interface Doctor {
  id: number;
  name: string;
  specialty: string;
  yearsExperience: number;
  phone: string;
  email: string;
}

export interface Appointment {
  id: number;
  patientId: number;
  doctorId: number;
  dateTime: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  notes: string;
}

export interface HospitalConfig {
  tenantId: string;
  hospitalName: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  features: FeatureFlags;
}

export interface FeatureFlags {
  doctorBooking: boolean;
  inpatientWards: boolean;
  pharmacyInventory: boolean;
  labManagement: boolean;
  mpesaStkPush: boolean;
  insuranceClaims: boolean;
  patientPortal: boolean;
  telemedicine: boolean;
  radiology: boolean;
  pharmacy: boolean;
  inventory: boolean;
  billing: boolean;
  reports: boolean;
}

export interface User {
  id: number;
  username: string;
  email?: string;
  role: 'ADMIN' | 'DOCTOR' | 'NURSE' | 'STAFF';
  fullName?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}

export interface RefreshRequest {
  refreshToken: string;
}

export interface AppointmentRequest {
  patientId: number;
  doctorId: number;
  dateTime: string;
  notes?: string;
}