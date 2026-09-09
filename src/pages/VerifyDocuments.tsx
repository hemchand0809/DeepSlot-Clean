import { useEffect, useState } from 'react';

const API_BASE =
  import.meta.env.VITE_API_URL ||
  'https://deepslot-clean.onrender.com';

interface Appointment {
  id: string;
  booking_id: string;
  user_id: string;
  office_id: string;
  service_id: string;
  scheduled_date: string;
  scheduled_time: string;
  status: string;
}

const VerifyDocuments = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const token = localStorage.getItem('mern_token');

      if (!token) {
        setError('Officer login session expired.');
        return;
      }

      const response = await fetch(
        `${API_BASE}/api/appointments`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load appointments');
      }

      setAppointments(data);
    } catch (err: any) {
      console.error('VERIFY DOCUMENTS ERROR:', err);
      setError(err.message || 'Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="card p-12 text-center">
        <div className="w-10 h-10 mx-auto border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-secondary-500">
          Loading documents...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold text-secondary-900">
          Document Verification
        </h1>
        <p className="text-secondary-500 mt-1">
          Review documents submitted by citizens
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-red-50 text-red-600">
          {error}
        </div>
      )}

      {appointments.length === 0 ? (
        <div className="card p-12 text-center">
          <h2 className="text-xl font-semibold mb-2">
            No Appointments
          </h2>

          <p className="text-secondary-500">
            There are currently no appointments assigned to your office.
          </p>
        </div>
      ) : (
        <div className="space-y-4">

          {appointments.map((appointment) => (
            <div
              key={appointment.id}
              className="card p-6"
            >
              <div className="flex justify-between items-start">

                <div>
                  <h2 className="text-lg font-semibold">
                    Booking ID: {appointment.booking_id}
                  </h2>

                  <p className="text-secondary-500 mt-2">
                    Date: {appointment.scheduled_date}
                  </p>

                  <p className="text-secondary-500">
                    Time: {appointment.scheduled_time}
                  </p>

                  <p className="text-secondary-500">
                    Appointment Status: {appointment.status}
                  </p>
                </div>

                <span className="px-3 py-1 rounded-full text-sm bg-yellow-100 text-yellow-700">
                  Pending Verification
                </span>

              </div>

              <div className="mt-5 pt-5 border-t border-secondary-200">
                <button
                  className="px-5 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700"
                  onClick={() => {
                    alert(
                      `Documents for ${appointment.booking_id} will open here.`
                    );
                  }}
                >
                  View Documents
                </button>
              </div>

            </div>
          ))}

        </div>
      )}

    </div>
  );
};

export default VerifyDocuments;