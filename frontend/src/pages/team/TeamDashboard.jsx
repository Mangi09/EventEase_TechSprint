import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import EventCard from '../../components/common/EventCard';
import { eventsAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const TeamDashboard = () => {
  const { currentUser } = useAuth();
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Event Organizers
  const organizers = [
    { name: 'GDG On Campus SIES GST', logo: '🎯', color: 'bg-orange-500' },
    { name: 'Technical Team', logo: '💻', color: 'bg-blue-500' },
    { name: 'CSI', logo: '🖥️', color: 'bg-green-500' },
    { name: 'Arena', logo: '🏆', color: 'bg-purple-500' },
    { name: 'IEEE', logo: '⚡', color: 'bg-red-500' },
  ];

  useEffect(() => {
    fetchUpcomingEvents();
  }, []);

  const fetchUpcomingEvents = async () => {
    try {
      const response = await eventsAPI.getAll({ upcoming: true });
      setUpcomingEvents(response.data.events || [
        {
          id: '1',
          title: 'Tech Sprint Hackathon 2024',
          category: 'Technical',
          organizerName: 'IEEE',
          coordinatorCount: 10,
          startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          location: 'Main Campus',
          venue: 'Main Auditorium',
          isFree: true,
          imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400',
        },
        {
          id: '2',
          title: 'Cultural Fest 2024',
          category: 'Cultural',
          organizerName: 'Cultural Committee',
          coordinatorCount: 15,
          startDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
          location: 'Open Ground',
          venue: 'Main Ground',
          isFree: true,
          imageUrl: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=400',
        },
      ]);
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
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Team Dashboard 👔</h1>
          <p className="text-gray-600">Welcome back! Manage your events and track performance</p>
        </div>

        {/* Upcoming Events Section */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Upcoming Events</h2>
            <Link to="/team/manage-events" className="text-primary hover:text-primary-dark font-medium">
              Manage Events →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {upcomingEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </div>

        {/* Event Organizers Section */}
        <div className="bg-white rounded-lg shadow-card p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Event Organizers</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
            {organizers.map((organizer, index) => (
              <div key={index} className="flex flex-col items-center group cursor-pointer">
                <div className={`w-24 h-24 ${organizer.color} rounded-full shadow-card group-hover:shadow-card-hover transition-all transform group-hover:scale-105 flex items-center justify-center mb-3`}>
                  <span className="text-4xl">{organizer.logo}</span>
                </div>
                <p className="text-center text-sm font-medium text-gray-700">
                  {organizer.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamDashboard;
