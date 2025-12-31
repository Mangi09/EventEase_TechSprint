import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { eventsAPI } from '../../services/api';
import { toast } from 'react-toastify';

const CreateEventPage = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Technical',
    startDate: '',
    endDate: '',
    location: '',
    venue: '',
    capacity: 100,
    isFree: true,
    price: 0,
    imageUrl: '',
  });

  const categories = ['Technical', 'Cultural', 'Sports', 'Workshop', 'Seminar', 'Other'];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleAISuggest = async () => {
    if (!formData.venue || !formData.startDate) {
      toast.warning('Please fill venue and preferred date first');
      return;
    }

    setLoadingAI(true);
    try {
      const response = await eventsAPI.suggestSlots({
        venue: formData.venue,
        duration: 2,
        preferredDates: [formData.startDate],
      });
      setAiSuggestions(response.data.suggestions);
      toast.success('AI suggestions generated!');
    } catch (error) {
      toast.error('Failed to get AI suggestions');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const eventData = {
        ...formData,
        organizerId: currentUser.uid,
        organizerName: currentUser.displayName || currentUser.email,
        coordinatorCount: 1,
        registeredCount: 0,
      };

      await eventsAPI.create(eventData);
      toast.success('Event created successfully!');
      navigate('/coordinator/dashboard');
    } catch (error) {
      toast.error('Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Create New Event 🎪</h1>
        <p className="text-gray-600 mb-8">Fill in the details to create an amazing event</p>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-card p-8 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Event Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="input"
              placeholder="Amazing Tech Hackathon 2024"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={4}
              className="input"
              placeholder="Describe your event..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
              <select name="category" value={formData.category} onChange={handleChange} className="input">
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Capacity *</label>
              <input
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                required
                min="1"
                className="input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date *</label>
              <input
                type="datetime-local"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                required
                className="input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date *</label>
              <input
                type="datetime-local"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                required
                className="input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location *</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                className="input"
                placeholder="Main Campus"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Venue *</label>
              <input
                type="text"
                name="venue"
                value={formData.venue}
                onChange={handleChange}
                required
                className="input"
                placeholder="Main Auditorium"
              />
            </div>
          </div>

          <div className="bg-primary bg-opacity-10 border-2 border-primary rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-lg">🤖 AI Time-Slot Suggestions</h3>
                <p className="text-sm text-gray-600">Get AI-powered suggestions to avoid conflicts</p>
              </div>
              <button
                type="button"
                onClick={handleAISuggest}
                disabled={loadingAI}
                className="btn btn-primary"
              >
                {loadingAI ? 'Generating...' : 'Get Suggestions'}
              </button>
            </div>
            {aiSuggestions && (
              <div className="bg-white rounded p-4 mt-4">
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{aiSuggestions}</p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                name="isFree"
                checked={formData.isFree}
                onChange={handleChange}
                className="mr-2"
              />
              <span className="text-sm font-medium text-gray-700">Free Event</span>
            </label>

            {!formData.isFree && (
              <div className="flex-1">
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  min="0"
                  className="input"
                  placeholder="Price in ₹"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Event Image URL (optional)</label>
            <input
              type="url"
              name="imageUrl"
              value={formData.imageUrl}
              onChange={handleChange}
              className="input"
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 btn btn-primary py-3 text-lg font-semibold disabled:opacity-50"
            >
              {loading ? 'Creating Event...' : 'Create Event'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/coordinator/dashboard')}
              className="btn btn-secondary px-8 py-3"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEventPage;
