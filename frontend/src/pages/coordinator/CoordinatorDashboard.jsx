import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { eventsAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const CoordinatorDashboard = () => {
  const { currentUser } = useAuth();
  const [myEvents, setMyEvents] = useState([]);
  const [stats, setStats] = useState({ total: 0, upcoming: 0, registrations: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const fetchMyEvents = async () => {
    try {
      const response = await eventsAPI.getAll({ organizerId: currentUser.uid });
      const events = response.data.events || [];
      setMyEvents(events);
      setStats({
        total: events.length,
        upcoming: events.filter(e => new Date(e.startDate) > new Date()).length,
        registrations: events.reduce((sum, e) => sum + (e.registeredCount || 0), 0),
      });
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
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Coordinator Dashboard 👔</h1>
            <p className="text-gray-600">Manage your events and track performance</p>
          </div>
          <Link to="/coordinator/create-event" className="btn btn-primary px-6 py-3">
            + Create Event
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-gray-500 text-sm font-medium mb-1">Total Events</h3>
                <p className="text-3xl font-bold text-primary">{stats.total}</p>
              </div>
              <div className="text-4xl">🎪</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-gray-500 text-sm font-medium mb-1">Upcoming Events</h3>
                <p className="text-3xl font-bold text-success">{stats.upcoming}</p>
              </div>
              <div className="text-4xl">📅</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-gray-500 text-sm font-medium mb-1">Total Registrations</h3>
                <p className="text-3xl font-bold text-gray-600">{stats.registrations}</p>
              </div>
              <div className="text-4xl">👥</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-card p-6 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">My Events</h2>
            <Link to="/coordinator/analytics" className="text-primary hover:text-primary-dark font-medium">
              View Analytics →
            </Link>
          </div>

          {myEvents.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Event Name</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Registrations</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {myEvents.map((event) => (
                    <tr key={event.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div className="font-medium text-gray-900">{event.title}</div>
                        <div className="text-sm text-gray-600">{event.category}</div>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-600">
                        {new Date(event.startDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-600">
                        {event.registeredCount || 0} / {event.capacity}
                      </td>
                      <td className="px-4 py-4">
                        <span className={`badge ${new Date(event.startDate) > new Date() ? 'badge-success' : 'bg-gray-200 text-gray-700'}`}>
                          {new Date(event.startDate) > new Date() ? 'Upcoming' : 'Completed'}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex gap-2">
                          <Link to={`/coordinator/edit-event/${event.id}`} className="text-primary hover:text-primary-dark text-sm font-medium">
                            Edit
                          </Link>
                          <Link to={`/events/${event.id}`} className="text-gray-600 hover:text-gray-900 text-sm font-medium">
                            View
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🎪</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No events created yet</h3>
              <p className="text-gray-600 mb-6">Start creating amazing events for your community!</p>
              <Link to="/coordinator/create-event" className="btn btn-primary inline-block">
                Create Your First Event
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoordinatorDashboard;
