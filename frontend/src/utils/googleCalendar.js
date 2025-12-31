// Google Calendar Integration Utility

export const syncEventToGoogleCalendar = (event) => {
  try {
    const startDate = new Date(event.startDate);
    const endDate = new Date(event.endDate);

    const formatDate = (date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: event.title,
      details: event.description || '',
      location: `${event.location} - ${event.venue}`,
      dates: `${formatDate(startDate)}/${formatDate(endDate)}`,
    });

    const url = `https://calendar.google.com/calendar/render?${params.toString()}`;
    window.open(url, '_blank');
    
    return true;
  } catch (error) {
    console.error('Error syncing to Google Calendar:', error);
    return false;
  }
};

export const syncMultipleEventsToGoogleCalendar = (events) => {
  if (events.length === 0) {
    return false;
  }

  events.forEach((event, index) => {
    setTimeout(() => {
      syncEventToGoogleCalendar(event);
    }, index * 500);
  });

  return true;
};
