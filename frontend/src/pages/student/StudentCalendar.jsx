import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { registrationsAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const StudentCalendar = () => {
  const { currentUser } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('month');

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const fetchMyEvents = async () => {
    try {
      const response = await registrationsAPI.getUserRegistrations(currentUser.uid);
      setEvents(response.data.registrations?.map(r => r.event) || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">My Calendar 📅</h1>
          <p className="text-gray-600">View all your registered events in one place</p>
        </div>

        <div className="bg-white rounded-lg shadow-card p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex gap-2">
              <button onClick={() => setView('month')} className={`px-4 py-2 rounded ${view === 'month' ? 'btn-primary' : 'btn-secondary'}`}>
                Month
              </button>
              <button onClick={() => setView('week')} className={`px-4 py-2 rounded ${view === 'week' ? 'btn-primary' : 'btn-secondary'}`}>
                Week
              </button>
              <button onClick={() => setView('list')} className={`px-4 py-2 rounded ${view === 'list' ? 'btn-primary' : 'btn-secondary'}`}>
                List
              </button>
            </div>
            <button className="btn btn-success">Sync with Google Calendar</button>
          </div>

          <div className="space-y-4">
            {events.length > 0 ? (
              events.map((event) => (
                <div key={event.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">{event.title}</h3>
                      <p className="text-gray-600 text-sm">{new Date(event.startDate).toLocaleDateString()}</p>
                      <p className="text-gray-600 text-sm">{event.location}</p>
                    </div>
                    <span className="badge badge-warning">{event.category}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📅</div>
                <p className="text-gray-600">No events in your calendar yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentCalendar;
