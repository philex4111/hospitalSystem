import { useState, useEffect } from 'react';
import { Appointment, AppointmentRequest } from '../types';
import { api } from '../api/client';

export function useAppointments() {
  const [data, setData] = useState<Appointment[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAppointments = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const appointments = await api.getAppointments();
      setData(appointments);
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Failed to fetch appointments'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const createAppointment = async (
    appointment: AppointmentRequest
  ): Promise<Appointment> => {
    const newAppointment = await api.createAppointment(appointment);
    setData((prev) =>
      prev ? [...prev, newAppointment] : [newAppointment]
    );
    return newAppointment;
  };

  const completeAppointment = async (id: number) => {
    await api.completeAppointment(id);
    setData((prev) =>
      prev?.map((a) =>
        a.id === id ? { ...a, status: 'COMPLETED' as const } : a
      ) || []
    );
  };

  const cancelAppointment = async (id: number) => {
    await api.cancelAppointment(id);
    setData((prev) =>
      prev?.map((a) =>
        a.id === id ? { ...a, status: 'CANCELLED' as const } : a
      ) || []
    );
  };

  const rescheduleAppointment = async (
    id: number,
    dateTime: string
  ): Promise<Appointment> => {
    const updated = await api.rescheduleAppointment(id, dateTime);
    setData((prev) =>
      prev?.map((a) => (a.id === id ? updated : a)) || []
    );
    return updated;
  };

  const deleteAppointment = async (id: number) => {
    await api.deleteAppointment(id);
    setData((prev) => prev?.filter((a) => a.id !== id) || []);
  };

  return {
    data,
    isLoading,
    error,
    refetch: fetchAppointments,
    createAppointment,
    completeAppointment,
    cancelAppointment,
    rescheduleAppointment,
    deleteAppointment,
  };
}