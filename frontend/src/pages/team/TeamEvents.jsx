import { useState, useEffect } from 'react';
import { eventsAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const TeamEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [hoveredDate, setHoveredDate] = useState(null);

  // Organizer colors
  const organizerColors = {
    'Technical Team': 'bg-blue-500',
    'CSI': 'bg-green-500',
    'IEEE': 'bg-red-500',
    'Arena': 'bg-purple-500',
    'GDG On Campus SIES GST': 'bg-orange-500',
  };

  useEffect(() => {
    fetchAllEvents();
  }, []);

  const fetchAllEvents = async () => {
    try {
      const response = await eventsAPI.getAll();
      setEvents(response.data.events || []);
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

  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">View all upcoming events across all organizers</p>
        </div>

        {/* Legend */}
        <div className="bg-white rounded-lg shadow-card p-6 mb-6">
          <h3 className="font-semibold text-gray-900 mb-3">Organizer Legend:</h3>
          <div className="flex flex-wrap gap-4">
            {Object.entries(organizerColors).map(([org, color]) => (
              <div key={org} className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded-full ${color}`}></div>
                <span className="text-sm text-gray-700">{org}</span>
              </div>
            ))}
          </div>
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
              <div key={day} className="text-center font-semibold text-gray-700 py-2 border-b-2 border-gray-300">
                {day}
              </div>
            ))}

            {/* Empty cells */}
            {[...Array(startingDayOfWeek)].map((_, index) => (
              <div key={`empty-${index}`} className="border border-gray-200 rounded p-2 h-28 bg-gray-50"></div>
            ))}

            {/* Days */}
            {[...Array(daysInMonth)].map((_, index) => {
              const day = index + 1;
              const dayEvents = getEventsForDate(day);
              const isToday = day === new Date().getDate() &&
                             currentDate.getMonth() === new Date().getMonth() &&
                             currentDate.getFullYear() === new Date().getFullYear();

              return (
                <div
                  key={day}
                  className={`border border-gray-200 rounded p-2 h-28 transition-all hover:shadow-lg cursor-pointer relative ${
                    isToday ? 'bg-primary bg-opacity-10 border-primary' : 'bg-white'
                  }`}
                  onMouseEnter={() => setHoveredDate(`${currentDate.getMonth()}-${day}`)}
                  onMouseLeave={() => setHoveredDate(null)}
                >
                  <div className={`text-sm font-semibold mb-2 ${isToday ? 'text-primary' : 'text-gray-700'}`}>
                    {day}
                  </div>
                  
                  {/* Color dots for each organizer */}
                  <div className="flex flex-wrap gap-1">
                    {dayEvents.map((event, idx) => {
                      const color = organizerColors[event.organizerName] || 'bg-gray-500';
                      return (
                        <div
                          key={idx}
                          className={`w-3 h-3 rounded-full ${color}`}
                          title={event.title}
                        ></div>
                      );
                    })}
                  </div>

                  {/* Tooltip on hover */}
                  {hoveredDate === `${currentDate.getMonth()}-${day}` && dayEvents.length > 0 && (
                    <div className="absolute top-full left-0 mt-2 bg-dark text-white p-3 rounded-lg shadow-xl z-10 w-64 text-sm">
                      {dayEvents.map((event, idx) => (
                        <div key={idx} className="mb-2 last:mb-0">
                          <div className="font-semibold">{event.title}</div>
                          <div className="text-xs text-gray-300">
                            {event.organizerName} • {new Date(event.startDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          <div className="text-xs text-gray-300">{event.venue}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamEvents;
