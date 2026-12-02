import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import {
  AuthTokens,
  Doctor,
  Patient,
  Appointment,
  HospitalConfig,
  AppointmentRequest,
  TokenResponse,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

class ApiClient {
  private client: AxiosInstance;
  private tenantId: string = 'demo';
  private tokens: AuthTokens | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true,
    });

    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        if (this.tokens?.accessToken) {
          config.headers.Authorization = `Bearer ${this.tokens.accessToken}`;
        }
        config.headers['X-Tenant-ID'] = this.tenantId;
        return config;
      }
    );

    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401 && this.tokens?.refreshToken) {
          try {
            const response = await axios.post(
              `${API_BASE_URL}/api/auth/refresh`,
              { refreshToken: this.tokens.refreshToken },
              { headers: { 'X-Tenant-ID': this.tenantId } }
            );
            this.tokens = response.data;
            if (this.tokens?.accessToken) {
              error.config.headers.Authorization = `Bearer ${this.tokens.accessToken}`;
            }
            return this.client.request(error.config);
          } catch {
            this.clearAuth();
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  setTenantId(tenantId: string) {
    this.tenantId = tenantId;
  }

  setTokens(tokens: AuthTokens) {
    this.tokens = tokens;
    localStorage.setItem('authTokens', JSON.stringify(tokens));
  }

  getTokens(): AuthTokens | null {
    if (!this.tokens) {
      const stored = localStorage.getItem('authTokens');
      if (stored) this.tokens = JSON.parse(stored);
    }
    return this.tokens;
  }

  clearAuth() {
    this.tokens = null;
    localStorage.removeItem('authTokens');
  }

  // Auth
  async login(username: string, password: string): Promise<TokenResponse> {
    const response = await this.client.post<TokenResponse>('/api/auth/login', {
      username,
      password,
    });
    this.setTokens(response.data);
    return response.data;
  }

  async logout() {
    this.clearAuth();
  }

  // Config
  async getConfig(): Promise<HospitalConfig> {
    const response = await this.client.get<HospitalConfig>('/api/config');
    return response.data;
  }

  // Patients
  async getPatients(): Promise<Patient[]> {
    const response = await this.client.get<Patient[]>('/patients');
    return response.data;
  }

  async getPatient(id: number): Promise<Patient> {
    const response = await this.client.get<Patient>(`/patients/${id}`);
    return response.data;
  }

  async createPatient(patient: Omit<Patient, 'id'>): Promise<Patient> {
    const response = await this.client.post<Patient>('/patients', patient);
    return response.data;
  }

  async updatePatient(id: number, patient: Partial<Patient>): Promise<Patient> {
    const response = await this.client.put<Patient>(`/patients/${id}`, patient);
    return response.data;
  }

  async deletePatient(id: number): Promise<void> {
    await this.client.delete(`/patients/${id}`);
  }

  // Doctors
  async getDoctors(): Promise<Doctor[]> {
    const response = await this.client.get<Doctor[]>('/doctors');
    return response.data;
  }

  async getDoctor(id: number): Promise<Doctor> {
    const response = await this.client.get<Doctor>(`/doctors/${id}`);
    return response.data;
  }

  async createDoctor(doctor: Omit<Doctor, 'id'>): Promise<Doctor> {
    const response = await this.client.post<Doctor>('/doctors', doctor);
    return response.data;
  }

  async updateDoctor(id: number, doctor: Partial<Doctor>): Promise<Doctor> {
    const response = await this.client.put<Doctor>(`/doctors/${id}`, doctor);
    return response.data;
  }

  async deleteDoctor(id: number): Promise<void> {
    await this.client.delete(`/doctors/${id}`);
  }

  // Appointments
  async getAppointments(): Promise<Appointment[]> {
    const response = await this.client.get<Appointment[]>('/appointments');
    return response.data;
  }

  async getAppointment(id: number): Promise<Appointment> {
    const response = await this.client.get<Appointment>(`/appointments/${id}`);
    return response.data;
  }

  async createAppointment(
    appointment: AppointmentRequest
  ): Promise<Appointment> {
    const response = await this.client.post<Appointment>(
      '/appointments',
      appointment
    );
    return response.data;
  }

  async completeAppointment(id: number): Promise<void> {
    await this.client.put(`/appointments/${id}/complete`);
  }

  async cancelAppointment(id: number): Promise<void> {
    await this.client.put(`/appointments/${id}/cancel`);
  }

  async rescheduleAppointment(
    id: number,
    dateTime: string
  ): Promise<Appointment> {
    const response = await this.client.put<Appointment>(
      `/appointments/${id}/reschedule`,
      { dateTime }
    );
    return response.data;
  }

  async deleteAppointment(id: number): Promise<void> {
    await this.client.delete(`/appointments/${id}`);
  }
}

export const api = new ApiClient();