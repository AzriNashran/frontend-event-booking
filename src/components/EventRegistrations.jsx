import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventService } from '../services/api';
import Button from './Button';
import './EventRegistrations.css';

const EventRegistrations = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchRegistrations();
  }, [eventId]);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await eventService.getEventRegistrations(eventId);
      
      if (result.success) {
        setEvent(result.data.event);
        setRegistrations(result.data.registrations);
      } else {
        setError(result.message || 'Failed to load registrations.');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to load registrations. Please try again.'
      );
      console.error('Error fetching registrations:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-MY', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Kuala_Lumpur',
    });
  };

  if (loading) {
    return (
      <div className="event-registrations">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading registrations...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="event-registrations">
        <div className="error-container">
          <p className="error-message">{error}</p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Button onClick={fetchRegistrations} variant="primary">
              Retry
            </Button>
            <Button onClick={() => navigate('/dashboard')} variant="secondary">
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="event-registrations">
      <div className="registrations-header">
        <div className="header-content">
          <h1>Event Registrations</h1>
          <div className="header-actions">
            {event && (
              <div className="event-info">
                <h2>{event.title}</h2>
                <p>
                  Date: {new Date(event.date).toLocaleDateString('en-MY', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    timeZone: 'Asia/Kuala_Lumpur',
                  })}
                </p>
                <p>
                  Total Registrations: <strong>{registrations.length}</strong> / {event.max_attendees}
                </p>
              </div>
            )}
            <div className="header-right">
              <Button onClick={() => navigate('/dashboard')} variant="primary">
                Back to Dashboard
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="registrations-content">
        {registrations.length === 0 ? (
          <div className="no-registrations">
            <p>No registrations found for this event.</p>
          </div>
        ) : (
          <div className="registrations-table-container">
            <table className="registrations-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Registered At</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map((registration, index) => (
                  <tr key={registration.id}>
                    <td>{index + 1}</td>
                    <td>{registration.name}</td>
                    <td>{registration.email}</td>
                    <td>{formatDate(registration.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventRegistrations;

