import { useState, useEffect } from 'react';
import { Doctor } from '../types';
import { api } from '../api/client';

export function useDoctors() {
  const [data, setData] = useState<Doctor[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDoctors = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const doctors = await api.getDoctors();
      setData(doctors);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch doctors');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const createDoctor = async (doctor: Omit<Doctor, 'id'>) => {
    const newDoctor = await api.createDoctor(doctor);
    setData((prev) => (prev ? [...prev, newDoctor] : [newDoctor]));
    return newDoctor;
  };

  const updateDoctor = async (id: number, doctor: Partial<Doctor>) => {
    const updated = await api.updateDoctor(id, doctor);
    setData((prev) =>
      prev?.map((d) => (d.id === id ? updated : d)) || []
    );
    return updated;
  };

  const deleteDoctor = async (id: number) => {
    await api.deleteDoctor(id);
    setData((prev) => prev?.filter((d) => d.id !== id) || []);
  };

  return {
    data,
    isLoading,
    error,
    refetch: fetchDoctors,
    createDoctor,
    updateDoctor,
    deleteDoctor,
  };
}