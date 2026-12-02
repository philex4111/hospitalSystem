import { useState, useEffect } from 'react';
import { useTenant } from '../contexts/TenantContext';
import { FeatureFlags } from '../types';
import { api } from '../api/client';
import { Save, RefreshCw, Building2, Shield, LayoutGrid, CreditCard } from 'lucide-react';

const featureSections = [
  {
    title: 'Core Clinical',
    icon: Building2,
    features: [
      { key: 'doctorBooking', label: 'Doctor Booking', description: 'Patient appointments and doctor scheduling' },
      { key: 'inpatientWards', label: 'Inpatient Wards', description: 'Ward and bed management' },
      { key: 'patientPortal', label: 'Patient Portal', description: 'Self-service patient access' },
    ],
  },
  {
    title: 'Medical Services',
    icon: LayoutGrid,
    features: [
      { key: 'pharmacy', label: 'Pharmacy', description: 'Prescription and dispensing' },
      { key: 'pharmacyInventory', label: 'Pharmacy Inventory', description: 'Drug stock management' },
      { key: 'labManagement', label: 'Lab Management', description: 'Lab orders and results' },
      { key: 'radiology', label: 'Radiology', description: 'Imaging orders and reports' },
    ],
  },
  {
    title: 'Business Operations',
    icon: CreditCard,
    features: [
      { key: 'billing', label: 'Billing', description: 'Invoicing and payments' },
      { key: 'insuranceClaims', label: 'Insurance Claims', description: 'Claim processing' },
      { key: 'inventory', label: 'Inventory', description: 'General inventory management' },
      { key: 'reports', label: 'Reports & Analytics', description: 'Business intelligence' },
    ],
  },
  {
    title: 'Advanced Features',
    icon: Shield,
    features: [
      { key: 'mpesaStkPush', label: 'M-Pesa STK Push', description: 'Mobile money payments' },
      { key: 'telemedicine', label: 'Telemedicine', description: 'Video consultations' },
    ],
  },
];

export default function Settings() {
  const { config, features, isLoading, tenantId } = useTenant();
  const [localFeatures, setLocalFeatures] = useState<FeatureFlags>(
    features || {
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
    }
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (features) {
      setLocalFeatures(features);
    }
  }, [features]);

  const handleFeatureChange = (key: keyof FeatureFlags, value: boolean) => {
    setLocalFeatures((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      // In a real app, this would call an API endpoint to update tenant config
      // await api.updateConfig({ features: localFeatures });
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleRefresh = async () => {
    // Force reload config from server
    const data = await api.getConfig();
    if (data.features) {
      setLocalFeatures(data.features);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">
          Manage hospital configuration and feature flags
        </p>
      </div>

      {/* Hospital Info */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-primary-100 rounded-xl flex items-center justify-center">
            <Building2 className="w-8 h-8 text-primary-700" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {config?.hospitalName || 'Hospital Management'}
            </h2>
            <p className="text-gray-500">Tenant ID: {tenantId}</p>
            <p className="text-sm text-gray-400 mt-1">
              Primary: {config?.primaryColor} • Secondary: {config?.secondaryColor}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={handleRefresh}
            disabled={saving}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <RefreshCw className="w-5 h-5" />
            <span>Refresh Config</span>
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
          {saved && (
            <div className="flex items-center gap-2 text-green-600 sm:col-span-3">
              <span className="text-sm font-medium">Settings saved successfully!</span>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
          </div>
        )}
      </div>

      {/* Feature Flags */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Feature Flags</h2>
        <p className="text-gray-600 mb-6">
          Enable or disable features for this hospital. Changes take effect after saving.
        </p>

        <div className="space-y-6">
          {featureSections.map((section) => (
            <div key={section.title}>
              <div className="flex items-center gap-2 mb-4">
                <section.icon className="w-5 h-5 text-primary-600" />
                <h3 className="text-lg font-medium text-gray-900">{section.title}</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {section.features.map((feature) => (
                  <label
                    key={feature.key}
                    className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-primary-200 transition-colors cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={localFeatures[feature.key as keyof FeatureFlags] || false}
                      onChange={(e) =>
                        handleFeatureChange(
                          feature.key as keyof FeatureFlags,
                          e.target.checked
                        )
                      }
                      className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-2 focus:ring-primary-500"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {feature.label}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {feature.description}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* System Info */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">System Information</h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-gray-500">Tenant ID</dt>
            <dd className="font-mono text-gray-900">{tenantId}</dd>
          </div>
          <div>
            <dt className="text-gray-500">API Endpoint</dt>
            <dd className="font-mono text-gray-900">
              {import.meta.env.VITE_API_URL || 'http://localhost:8080'}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500">Frontend Version</dt>
            <dd className="text-gray-900">1.0.0</dd>
          </div>
          <div>
            <dt className="text-gray-500">Environment</dt>
            <dd className="text-gray-900">
              {import.meta.env.MODE || 'development'}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}