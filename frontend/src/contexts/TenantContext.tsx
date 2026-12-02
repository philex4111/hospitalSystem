import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { HospitalConfig, FeatureFlags } from '../types';
import { api } from '../api/client';

interface TenantContextType {
  config: HospitalConfig | null;
  features: FeatureFlags | null;
  tenantId: string;
  setTenantId: (id: string) => void;
  isLoading: boolean;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export function TenantProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<HospitalConfig | null>(null);
  const [tenantId, setTenantId] = useState<string>(() => {
    // Try to get from subdomain or from Local storage
    const hostname = window.location.hostname;
    if (hostname.includes('.')) {
      const parts = hostname.split('.');
      if (parts.length >= 3 && parts[0] !== 'www') return parts[0];
    }
    return localStorage.getItem('tenantId') || 'demo';
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    localStorage.setItem('tenantId', tenantId);
    api.setTenantId(tenantId);
    loadConfig();
  }, [tenantId]);

  const loadConfig = async () => {
    setIsLoading(true);
    try {
      const data = await api.getConfig();
      setConfig(data);
    } catch (error) {
      console.error('Failed to load tenant config:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const features = config?.features || {
    doctorBooking: true,
    inpatientWards: false,
    pharmacyInventory: true,
    labManagement: false,
    mpesaStkPush: true,
    insuranceClaims: true,
    patientPortal: true,
    telemedicine: false,
    radiology: false,
    pharmacy: true,
    inventory: true,
    billing: true,
    reports: true,
  };

  return (
    <TenantContext.Provider
      value={{ config, features, tenantId, setTenantId, isLoading }}
    >
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  const context = useContext(TenantContext);
  if (!context) throw new Error('useTenant must be used within a TenantProvider');
  return context;
}