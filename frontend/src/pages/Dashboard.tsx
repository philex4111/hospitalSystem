import { Users, Stethoscope, Calendar, Activity, TrendingUp } from 'lucide-react';
import { usePatients } from '../hooks/usePatients';
import { useDoctors } from '../hooks/useDoctors';
import { useAppointments } from '../hooks/useAppointments';

const stats = [
  { name: 'Total Patients', icon: Users, color: 'bg-blue-500', key: 'patients' },
  { name: 'Total Doctors', icon: Stethoscope, color: 'bg-green-500', key: 'doctors' },
  {
    name: "Today's Appointments",
    icon: Calendar,
    color: 'bg-purple-500',
    key: 'appointments',
  },
  { name: 'Active Patients', icon: Activity, color: 'bg-orange-500', key: 'activePatients' },
];

export default function Dashboard() {
  const { data: patients } = usePatients();
  const { data: doctors } = useDoctors();
  const { data: appointments } = useAppointments();

  const today = new Date().toISOString().split('T')[0];
  const todaysAppointments =
    appointments?.filter((a) => a.dateTime.startsWith(today)).length || 0;
  const activePatients = patients?.length || 0;

  const values = {
    patients: patients?.length || 0,
    doctors: doctors?.length || 0,
    appointments: todaysAppointments,
    activePatients,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Welcome back! Here's an overview of your hospital.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.name}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {stat.name}
                </p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {values[stat.key as keyof typeof values]}
                </p>
              </div>
              <div className={`p-3 rounded-xl ${stat.color}`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <a
            href="/patients"
            className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Users className="w-6 h-6 text-primary-600" />
            <span className="font-medium text-gray-700">Manage Patients</span>
          </a>
          <a
            href="/doctors"
            className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Stethoscope className="w-6 h-6 text-green-600" />
            <span className="font-medium text-gray-700">Manage Doctors</span>
          </a>
          <a
            href="/appointments"
            className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Calendar className="w-6 h-6 text-purple-600" />
            <span className="font-medium text-gray-700">Schedule Appointment</span>
          </a>
          <a
            href="/settings"
            className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <TrendingUp className="w-6 h-6 text-orange-600" />
            <span className="font-medium text-gray-700">View Reports</span>
          </a>
        </div>
      </div>
    </div>
  );
}