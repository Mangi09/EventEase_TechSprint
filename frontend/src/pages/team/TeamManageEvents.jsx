import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { eventsAPI } from '../../services/api';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { toast } from 'react-toastify';

const TeamManageEvents = () => {
  const { currentUser } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [userTeamName, setUserTeamName] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    timeSlots: [],
    venue: '',
    registrationLink: '',
  });

  const venues = ['GST Auditorium', 'Seminar Hall', 'CC Lab', 'Classroom'];
  
  // Generate 1-hour time slots
  const timeSlots = [];
  for (let hour = 9; hour <= 20; hour++) {
    timeSlots.push(`${hour}:00 - ${hour + 1}:00`);
  }

  useEffect(() => {
    fetchUserTeamName();
    fetchMyEvents();
  }, []);

  const fetchUserTeamName = async () => {
    try {
      const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
      if (userDoc.exists()) {
        setUserTeamName(userDoc.data().teamName || 'Team Member');
      }
    } catch (error) {
      console.error('Error fetching team name:', error);
    }
  };

  const fetchMyEvents = async () => {
    try {
      const response = await eventsAPI.getAll({ organizerId: currentUser.uid });
      setEvents(response.data.events || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleTimeSlotToggle = (slot) => {
    if (formData.timeSlots.includes(slot)) {
      setFormData({
        ...formData,
        timeSlots: formData.timeSlots.filter(s => s !== slot),
      });
    } else {
      setFormData({
        ...formData,
        timeSlots: [...formData.timeSlots, slot],
      });
    }
  };

  // CONFLICT VALIDATION - Check if event with same date, time, and venue exists
  const checkConflict = async () => {
    try {
      const response = await eventsAPI.getAll();
      const allEvents = response.data.events || [];

      for (const event of allEvents) {
        // Skip the event being edited
        if (editingEvent && event.id === editingEvent.id) continue;

        const eventDate = new Date(event.startDate).toDateString();
        const formDate = new Date(formData.date).toDateString();

        // Check if same date and venue
        if (eventDate === formDate && event.venue === formData.venue) {
          // Check if any time slots overlap
          const eventTime = new Date(event.startDate).getHours();
          for (const slot of formData.timeSlots) {
            const slotHour = parseInt(slot.split(':')[0]);
            if (eventTime === slotHour) {
              return {
                hasConflict: true,
                conflictEvent: event,
              };
            }
          }
        }
      }

      return { hasConflict: false };
    } catch (error) {
      console.error('Error checking conflicts:', error);
      return { hasConflict: false };
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.date || formData.timeSlots.length === 0 || !formData.venue) {
      toast.error('Please fill all required fields');
      return;
    }

    // Check for conflicts
    const conflictCheck = await checkConflict();
    if (conflictCheck.hasConflict) {
      toast.error(
        `An event already exists at this date, time, and venue. 
         Conflicting event: "${conflictCheck.conflictEvent.title}"
         Please choose a different slot.`,
        { autoClose: 5000 }
      );
      return;
    }

    try {
      // Create proper date-time strings
      const startTime = formData.timeSlots[0].split(' - ')[0];
      const endTime = formData.timeSlots[formData.timeSlots.length - 1].split(' - ')[1];
      
      const eventData = {
        title: formData.title,
        description: formData.description,
        category: 'General',
        organizerId: currentUser.uid,
        organizerName: userTeamName || currentUser.displayName || currentUser.email || 'Team Member',
        organizerLogo: '',
        startDate: `${formData.date}T${startTime}:00.000Z`,
        endDate: `${formData.date}T${endTime}:00.000Z`,
        location: formData.venue,
        venue: formData.venue,
        capacity: 100,
        registeredCount: 0,
        tags: [],
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400',
        isFree: true,
        price: 0,
        coordinatorCount: 1,
        registrationLink: formData.registrationLink || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (editingEvent) {
        await eventsAPI.update(editingEvent.id, eventData);
        toast.success('Event updated successfully!');
      } else {
        await eventsAPI.create(eventData);
        toast.success('Event created successfully!');
      }

      setShowModal(false);
      resetForm();
      fetchMyEvents();
    } catch (error) {
      console.error('Error saving event:', error);
      toast.error(error.response?.data?.error || 'Failed to save event. Please try again.');
    }
  };

  const handleEdit = (event) => {
    setEditingEvent(event);
    const eventDate = new Date(event.startDate);
    const startHour = eventDate.getHours();
    const endHour = new Date(event.endDate).getHours();
    
    const slots = [];
    for (let h = startHour; h < endHour; h++) {
      slots.push(`${h}:00 - ${h + 1}:00`);
    }

    setFormData({
      title: event.title,
      description: event.description,
      date: event.startDate.split('T')[0],
      timeSlots: slots,
      venue: event.venue,
      registrationLink: event.registrationLink || '',
    });
    setShowModal(true);
  };

  const handleDelete = async () => {
    try {
      await eventsAPI.delete(eventToDelete.id);
      toast.success('Event deleted successfully!');
      setShowDeleteModal(false);
      setEventToDelete(null);
      fetchMyEvents();
    } catch (error) {
      toast.error('Failed to delete event');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      date: '',
      timeSlots: [],
      venue: '',
      registrationLink: '',
    });
    setEditingEvent(null);
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Create and manage your events</p>
        </div>

        {/* Create Event Button */}
        <div className="mb-8">
          <button
            onClick={openCreateModal}
            className="btn btn-primary px-8 py-4 text-lg font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all"
          >
            + Create Event
          </button>
        </div>

        {/* Events List */}
        <div className="bg-white rounded-lg shadow-card p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">My Events</h2>
          
          {events.length > 0 ? (
            <div className="space-y-3">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-gray-900">{event.title}</h3>
                    <div className="flex gap-4 text-sm text-gray-600 mt-1">
                      <span>📅 {new Date(event.startDate).toLocaleDateString()}</span>
                      <span>🕐 {new Date(event.startDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                      <span>📍 {event.venue}</span>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleEdit(event)}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => {
                        setEventToDelete(event);
                        setShowDeleteModal(true);
                      }}
                      className="text-red-600 hover:text-red-800 font-medium"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📅</div>
              <p className="text-gray-600">No events created yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Create/Edit Event Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingEvent ? 'Edit Event' : 'Create Event'}
                </h2>
                <button
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Event Name *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    className="input"
                    placeholder="Enter event name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Event Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    rows={3}
                    className="input"
                    placeholder="Describe your event"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Event Date *</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                    min={new Date().toISOString().split('T')[0]}
                    className="input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Event Time (Select 1-hour slots) *</label>
                  <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto p-2 border rounded-lg">
                    {timeSlots.map((slot) => (
                      <label
                        key={slot}
                        className={`flex items-center p-2 rounded cursor-pointer transition-colors ${
                          formData.timeSlots.includes(slot)
                            ? 'bg-primary text-dark font-semibold'
                            : 'bg-gray-100 hover:bg-gray-200'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={formData.timeSlots.includes(slot)}
                          onChange={() => handleTimeSlotToggle(slot)}
                          className="mr-2"
                        />
                        <span className="text-sm">{slot}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Event Venue *</label>
                  <select
                    name="venue"
                    value={formData.venue}
                    onChange={handleChange}
                    required
                    className="input"
                  >
                    <option value="">Select venue</option>
                    {venues.map((venue) => (
                      <option key={venue} value={venue}>{venue}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Registration Link</label>
                  <input
                    type="url"
                    name="registrationLink"
                    value={formData.registrationLink}
                    onChange={handleChange}
                    className="input"
                    placeholder="https://forms.google.com/..."
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 btn btn-primary py-3 font-semibold"
                  >
                    {editingEvent ? 'Update Event' : 'Save Event'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      resetForm();
                    }}
                    className="px-8 btn btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Delete Event?</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete "{eventToDelete?.title}"? This action cannot be undone.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setEventToDelete(null);
                }}
                className="flex-1 btn btn-secondary py-2"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 btn btn-danger py-2"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamManageEvents;
