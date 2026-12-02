import { useState, useEffect } from 'react';
import { Patient } from '../types';
import { api } from '../api/client';

export function usePatients() {
  const [data, setData] = useState<Patient[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPatients = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const patients = await api.getPatients();
      setData(patients);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch patients');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const createPatient = async (patient: Omit<Patient, 'id'>) => {
    const newPatient = await api.createPatient(patient);
    setData((prev) => (prev ? [...prev, newPatient] : [newPatient]));
    return newPatient;
  };

  const updatePatient = async (id: number, patient: Partial<Patient>) => {
    const updated = await api.updatePatient(id, patient);
    setData((prev) =>
      prev?.map((p) => (p.id === id ? updated : p)) || []
    );
    return updated;
  };

  const deletePatient = async (id: number) => {
    await api.deletePatient(id);
    setData((prev) => prev?.filter((p) => p.id !== id) || []);
  };

  return {
    data,
    isLoading,
    error,
    refetch: fetchPatients,
    createPatient,
    updatePatient,
    deletePatient,
  };
}