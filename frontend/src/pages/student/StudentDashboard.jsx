import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import EventCard from '../../components/common/EventCard';
import { registrationsAPI, eventsAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const StudentDashboard = () => {
  const { currentUser } = useAuth();
  const [myEvents, setMyEvents] = useState([]);
  const [recommendedEvents, setRecommendedEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [registrations, events] = await Promise.all([
        registrationsAPI.getUserRegistrations(currentUser.uid),
        eventsAPI.getAll({ limit: 4 }),
      ]);
      setMyEvents(registrations.data.registrations || []);
      setRecommendedEvents(events.data.events || [
        {
          id: '1',
          title: 'AI Workshop Series',
          category: 'Technical',
          organizerName: 'Google DSC',
          startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          location: 'Tech Block',
          isFree: false,
          price: 299,
          imageUrl: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400',
        },
      ]);
    } catch (error) {
      console.error('Error:', error);
      setRecommendedEvents([
        {
          id: '1',
          title: 'AI Workshop Series',
          category: 'Technical',
          organizerName: 'Google DSC',
          startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          location: 'Tech Block',
          isFree: false,
          price: 299,
          imageUrl: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  const upcomingEvents = myEvents.filter(e => new Date(e.event?.startDate) > new Date()).length;
  const pastEvents = myEvents.filter(e => new Date(e.event?.startDate) <= new Date()).length;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome back, {currentUser.displayName || 'Student'}! 👋</h1>
          <p className="text-gray-600">Here's what's happening with your events</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-gray-500 text-sm font-medium mb-1">Registered Events</h3>
                <p className="text-3xl font-bold text-primary">{myEvents.length}</p>
              </div>
              <div className="text-4xl">🎫</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-gray-500 text-sm font-medium mb-1">Upcoming Events</h3>
                <p className="text-3xl font-bold text-success">{upcomingEvents}</p>
              </div>
              <div className="text-4xl">📅</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-gray-500 text-sm font-medium mb-1">Attended Events</h3>
                <p className="text-3xl font-bold text-gray-600">{pastEvents}</p>
              </div>
              <div className="text-4xl">✅</div>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-900">My Registered Events</h2>
            <Link to="/student/calendar" className="text-primary hover:text-primary-dark font-medium">
              View Calendar →
            </Link>
          </div>
          {myEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {myEvents.slice(0, 4).map((reg) => (
                <EventCard key={reg.id} event={reg.event} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-card p-12 text-center">
              <div className="text-6xl mb-4">🎉</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No events registered yet</h3>
              <p className="text-gray-600 mb-6">Start exploring amazing campus events!</p>
              <Link to="/events" className="btn btn-primary inline-block">
                Browse Events
              </Link>
            </div>
          )}
        </div>

        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Recommended for You</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendedEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
