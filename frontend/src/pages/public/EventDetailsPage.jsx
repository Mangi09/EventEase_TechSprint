import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { eventsAPI, registrationsAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { toast } from 'react-toastify';

const EventDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, userRole } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    try {
      const response = await eventsAPI.getById(id);
      setEvent(response.data.event);
    } catch (error) {
      console.error('Error:', error);
      // Demo event
      setEvent({
        id: id,
        title: 'Tech Sprint Hackathon 2024',
        description: 'Join us for an amazing 48-hour hackathon where you can build innovative solutions, meet talented developers, and win exciting prizes! This event is perfect for students passionate about technology.',
        category: 'Technical',
        organizerName: 'IEEE Student Branch',
        organizerLogo: '',
        coordinatorCount: 10,
        startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        endDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString(),
        location: 'Main Campus',
        venue: 'Main Auditorium',
        capacity: 200,
        registeredCount: 87,
        isFree: true,
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!currentUser) {
      toast.warning('Please login to register');
      navigate('/login');
      return;
    }

    setRegistering(true);
    try {
      await registrationsAPI.register(id);
      setIsRegistered(true);
      toast.success('Successfully registered!');
    } catch (error) {
      toast.error('Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (!event) return <div className="container mx-auto px-4 py-16 text-center">Event not found</div>;

  const formatDate = (date) => new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const formatTime = (date) => new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        <Link to="/events" className="text-primary hover:text-primary-dark mb-4 inline-flex items-center gap-2">
          ← Back to Events
        </Link>

        <div className="bg-white rounded-lg shadow-card overflow-hidden mb-6">
          <img src={event.imageUrl} alt={event.title} className="w-full h-96 object-cover" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-card p-6 mb-6">
              <span className="badge badge-warning mb-3">{event.category}</span>
              <h1 className="text-4xl font-bold text-gray-900 mb-4">{event.title}</h1>
              <div className="flex items-center gap-4 text-gray-600 mb-6">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{event.organizerName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="badge badge-primary">{event.coordinatorCount} Coordinators</span>
                </div>
              </div>
              <div className="prose max-w-none">
                <h3 className="text-xl font-semibold mb-3">About This Event</h3>
                <p className="text-gray-700 leading-relaxed">{event.description}</p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-card p-6">
              <h3 className="text-xl font-semibold mb-4">Event Details</h3>
              <div className="space-y-3 text-gray-700">
                <p><strong>Capacity:</strong> {event.registeredCount} / {event.capacity} registered</p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full" style={{ width: `${(event.registeredCount / event.capacity) * 100}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-card p-6 sticky top-24">
              <h3 className="text-xl font-semibold mb-4">Event Information</h3>
              <div className="space-y-4 mb-6">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">📅</span>
                  <div>
                    <p className="text-sm text-gray-500">Date</p>
                    <p className="font-medium">{formatDate(event.startDate)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-2xl">🕐</span>
                  <div>
                    <p className="text-sm text-gray-500">Time</p>
                    <p className="font-medium">{formatTime(event.startDate)} - {formatTime(event.endDate)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-2xl">📍</span>
                  <div>
                    <p className="text-sm text-gray-500">Location</p>
                    <p className="font-medium">{event.location}</p>
                    <p className="text-sm text-gray-600">{event.venue}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-2xl">💰</span>
                  <div>
                    <p className="text-sm text-gray-500">Price</p>
                    <p className="font-medium text-success">{event.isFree ? 'FREE' : `₹${event.price}`}</p>
                  </div>
                </div>
              </div>

              {userRole === 'student' && (
                <button
                  onClick={handleRegister}
                  disabled={registering || isRegistered}
                  className="w-full btn btn-success py-3 text-lg font-semibold disabled:opacity-50"
                >
                  {isRegistered ? '✓ Registered' : registering ? 'Registering...' : 'Register Now'}
                </button>
              )}

              {!currentUser && (
                <Link to="/login" className="block w-full text-center btn btn-primary py-3 text-lg font-semibold">
                  Login to Register
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailsPage;
