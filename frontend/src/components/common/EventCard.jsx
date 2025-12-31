import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-toastify';

const EventCard = ({ event }) => {
  const { currentUser } = useAuth();
  const [isBookmarked, setIsBookmarked] = useState(false);

  const handleBookmark = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!currentUser) {
      toast.warning('Please login to bookmark events');
      return;
    }
    
    setIsBookmarked(!isBookmarked);
    toast.success(isBookmarked ? 'Removed from bookmarks' : 'Added to bookmarks');
  };

  const formatDate = (date) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
  };

  const formatTime = (date) => {
    const d = new Date(date);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Link to={`/events/${event.id}`} className="event-card block">
      {/* Event Image */}
      <div className="relative">
        <img
          src={event.imageUrl || 'https://via.placeholder.com/300x200?text=Event'}
          alt={event.title}
          className="w-full h-48 object-cover"
        />
        
        {/* Bookmark Button */}
        <button
          onClick={handleBookmark}
          className="absolute top-3 right-3 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-all"
        >
          <span className={`text-xl ${isBookmarked ? 'text-danger' : 'text-gray-400'}`}>
            {isBookmarked ? '❤️' : '🤍'}
          </span>
        </button>

        {/* Category Badge */}
        {event.category && (
          <div className="absolute top-3 left-3">
            <span className="badge badge-warning text-xs font-semibold px-3 py-1">
              {event.category}
            </span>
          </div>
        )}
      </div>

      {/* Event Details */}
      <div className="p-4">
        {/* Title and Coordinator Count */}
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900 line-clamp-2 flex-1">
            {event.title}
          </h3>
          {event.coordinatorCount && (
            <span className="badge badge-primary ml-2 whitespace-nowrap">
              {event.coordinatorCount} Coordinate
            </span>
          )}
        </div>

        {/* Organizer Info */}
        <div className="flex items-center space-x-2 mb-3">
          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
            {event.organizerLogo ? (
              <img src={event.organizerLogo} alt={event.organizerName} className="w-full h-full object-cover" />
            ) : (
              <span className="text-xs font-bold text-gray-600">
                {event.organizerName?.charAt(0)}
              </span>
            )}
          </div>
          <span className="text-sm text-gray-600">{event.organizerName}</span>
        </div>

        {/* Event Metadata */}
        <div className="space-y-2 text-sm text-gray-600 mb-4">
          <div className="flex items-center space-x-2">
            <span>📅</span>
            <span>{formatDate(event.startDate)}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span>🕐</span>
            <span>{formatTime(event.startDate)}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span>📍</span>
            <span className="line-clamp-1">{event.location}</span>
          </div>
        </div>

        {/* Price and Action */}
        <div className="flex items-center justify-between">
          <span className={`font-bold ${event.isFree ? 'text-success' : 'text-gray-900'}`}>
            {event.isFree ? 'FREE' : `₹${event.price}`}
          </span>
          <button className="btn btn-success text-sm px-4 py-2">
            Join Event
          </button>
        </div>
      </div>
    </Link>
  );
};

export default EventCard;
