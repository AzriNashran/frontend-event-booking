import React, { useState, useEffect, useMemo } from 'react';
import { eventService } from '../services/api';
import EventCard from './EventCard';
import RegistrationForm from './RegistrationForm';
import EventFilter from './EventFilter';

const EventListing = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await eventService.getAllEvents();
      setEvents(data);
    } catch (err) {
      setError('Failed to load events. Please try again later.');
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = (event) => {
    setSelectedEvent(event);
    setShowForm(true);
  };

  const handleRegistrationSuccess = () => {
    setShowForm(false);
    setSelectedEvent(null);
    // Refresh events to update available slots
    fetchEvents();
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setSelectedEvent(null);
  };

  const handleFilterChange = ({ startDate: start, endDate: end, searchTerm: search }) => {
    setStartDate(start || '');
    setEndDate(end || '');
    setSearchTerm(search || '');
  };

  const handleClearFilter = () => {
    setStartDate('');
    setEndDate('');
    setSearchTerm('');
  };

  // Filter events based on search term and date range
  const filteredEvents = useMemo(() => {
    let filtered = events;

    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase().trim();
      filtered = filtered.filter((event) =>
        event.title.toLowerCase().includes(searchLower)
      );
    }

    if (startDate || endDate) {
      filtered = filtered.filter((event) => {
        const eventDate = new Date(event.date);
        eventDate.setHours(0, 0, 0, 0); // Reset time to compare dates only

        let matchesStart = true;
        let matchesEnd = true;

        if (startDate) {
          const startDateObj = new Date(startDate);
          startDateObj.setHours(0, 0, 0, 0);
          matchesStart = eventDate >= startDateObj;
        }

        if (endDate) {
          const endDateObj = new Date(endDate);
          endDateObj.setHours(0, 0, 0, 0);
          matchesEnd = eventDate <= endDateObj;
        }

        return matchesStart && matchesEnd;
      });
    }

    return filtered;
  }, [events, startDate, endDate, searchTerm]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading events...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <p className="error-message">{error}</p>
        <button onClick={fetchEvents} className="btn btn-primary">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="event-listing">
      <h1>Event Booking System</h1>
      <p className="subtitle">Browse and register for available events</p>

      {showForm && selectedEvent && (
        <RegistrationForm
          event={selectedEvent}
          onSuccess={handleRegistrationSuccess}
          onClose={handleCloseForm}
        />
      )}

      <EventFilter
        onFilterChange={handleFilterChange}
        onClearFilter={handleClearFilter}
        startDate={startDate}
        endDate={endDate}
        searchTerm={searchTerm}
      />

      {events.length === 0 ? (
        <div className="no-events">
          <p>No events available at the moment.</p>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="no-events">
          <p>No events found matching your search criteria.</p>
          {(startDate || endDate || searchTerm) && (
            <button onClick={handleClearFilter} className="btn btn-primary">
              Clear Filter
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="events-grid">
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onRegister={handleRegister}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default EventListing;

