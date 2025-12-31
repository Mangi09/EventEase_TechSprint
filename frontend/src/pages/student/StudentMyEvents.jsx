import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { registrationsAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { toast } from 'react-toastify';
import { syncMultipleEventsToGoogleCalendar, syncEventToGoogleCalendar } from '../../utils/googleCalendar';

const StudentMyEvents = () => {
  const { currentUser } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());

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

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    return { daysInMonth, startingDayOfWeek };
  };

  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);

  const getEventsForDate = (day) => {
    return events.filter(event => {
      const eventDate = new Date(event.startDate);
      return eventDate.getDate() === day &&
             eventDate.getMonth() === currentDate.getMonth() &&
             eventDate.getFullYear() === currentDate.getFullYear();
    });
  };

  const handleSyncGoogleCalendar = () => {
    if (events.length === 0) {
      toast.warning('No events to sync!');
      return;
    }

    const success = syncMultipleEventsToGoogleCalendar(events);
    if (success) {
      toast.success(`Syncing ${events.length} events to Google Calendar! Check the new tabs.`);
    } else {
      toast.error('Failed to sync events');
    }
  };

  const handleSyncSingleEvent = (event) => {
    const success = syncEventToGoogleCalendar(event);
    if (success) {
      toast.success('Event opened in Google Calendar!');
    } else {
      toast.error('Failed to sync event');
    }
  };

  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">My Events 📅</h1>
            <p className="text-gray-600">View all your registered events in one place</p>
          </div>
          <button onClick={handleSyncGoogleCalendar} className="btn btn-success px-6 py-3">
            🔗 Sync with Google Calendar
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-card p-8">
          {/* Calendar Header */}
          <div className="flex justify-between items-center mb-8">
            <button
              onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}
              className="btn btn-secondary px-4 py-2"
            >
              ← Previous
            </button>
            <h2 className="text-3xl font-bold text-gray-900">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            <button
              onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}
              className="btn btn-secondary px-4 py-2"
            >
              Next →
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Day names */}
            {dayNames.map(day => (
              <div key={day} className="text-center font-semibold text-gray-700 py-2">
                {day}
              </div>
            ))}

            {/* Empty cells for days before month starts */}
            {[...Array(startingDayOfWeek)].map((_, index) => (
              <div key={`empty-${index}`} className="border border-gray-200 rounded p-2 h-24 bg-gray-50"></div>
            ))}

            {/* Days of the month */}
            {[...Array(daysInMonth)].map((_, index) => {
              const day = index + 1;
              const dayEvents = getEventsForDate(day);
              const isToday = day === new Date().getDate() &&
                             currentDate.getMonth() === new Date().getMonth() &&
                             currentDate.getFullYear() === new Date().getFullYear();

              return (
                <div
                  key={day}
                  className={`border border-gray-200 rounded p-2 h-24 transition-all hover:shadow-md cursor-pointer ${
                    isToday ? 'bg-primary bg-opacity-10 border-primary' : 'bg-white'
                  }`}
                >
                  <div className={`text-sm font-semibold mb-1 ${isToday ? 'text-primary' : 'text-gray-700'}`}>
                    {day}
                  </div>
                  <div className="space-y-1">
                    {dayEvents.map((event, idx) => (
                      <div
                        key={idx}
                        className="text-xs bg-primary text-dark px-2 py-1 rounded truncate"
                        title={event.title}
                      >
                        {event.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Events List Below Calendar */}
          <div className="mt-8 pt-8 border-t">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">All My Events</h3>
            {events.length > 0 ? (
              <div className="space-y-3">
                {events.map((event) => (
                  <div key={event.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow flex justify-between items-center">
                    <div>
                      <h4 className="font-semibold text-lg">{event.title}</h4>
                      <p className="text-gray-600 text-sm">
                        {new Date(event.startDate).toLocaleDateString('en-US', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </p>
                      <p className="text-gray-600 text-sm">{event.location} • {event.venue}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="badge badge-warning">{event.category}</span>
                      <button
                        onClick={() => handleSyncSingleEvent(event)}
                        className="btn btn-primary text-sm px-4 py-2"
                        title="Add to Google Calendar"
                      >
                        📅 Add to Calendar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📅</div>
                <p className="text-gray-600">No events registered yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentMyEvents;
