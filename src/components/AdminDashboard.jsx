import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventService } from '../services/api';
import { authService } from '../services/auth';
import CreateEventForm from './CreateEventForm';
import EventCard from './EventCard';
import Button from './Button';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(null);

  useEffect(() => {
    fetchAdmin();
    fetchEvents();
  }, []);

  const fetchAdmin = async () => {
    const adminData = await authService.getCurrentAdmin();
    setAdmin(adminData);
  };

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

  const handleCreateSuccess = (newEvent) => {
    setShowCreateForm(false);
    fetchEvents(); // Refresh events list
  };

  const handleDelete = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      return;
    }

    setDeleteLoading(eventId);
    try {
      const result = await eventService.deleteEvent(eventId);
      if (result.success) {
        fetchEvents(); // Refresh events list
      } else {
        alert(result.message || 'Failed to delete event.');
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        'Failed to delete event. Please try again.';
      alert(errorMessage);
    } finally {
      setDeleteLoading(null);
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    navigate('/login', { replace: true });
  };

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div className="admin-header-bar">
          <div className="header-left">
            <h1>Admin Dashboard</h1>
            {admin && (
              <p className="admin-welcome">
                Welcome, <strong>{admin.name}</strong> ({admin.email})
              </p>
            )}
          </div>
          <div className="header-right">
            <Button onClick={handleLogout} variant="secondary" className="logout-btn">
              LOGOUT
            </Button>
          </div>
        </div>
      </div>

      <div className="admin-content">
        <div className="admin-actions">
          <Button
            onClick={() => setShowCreateForm(true)}
            variant="primary"
            className="create-event-btn"
          >
            + Create New Event
          </Button>
        </div>

        {showCreateForm && (
          <CreateEventForm
            onSuccess={handleCreateSuccess}
            onCancel={() => setShowCreateForm(false)}
          />
        )}

        {error && (
          <div className="error-container">
            <p className="error-message">{error}</p>
            <Button onClick={fetchEvents} variant="primary">
              Retry
            </Button>
          </div>
        )}

        {!error && (
          <>
            <div className="events-header">
              <h2>All Events ({events.length})</h2>
            </div>

            {events.length === 0 ? (
              <div className="no-events">
                <p>No events found. Create your first event!</p>
              </div>
            ) : (
              <div className="admin-events-grid">
                {events.map((event) => (
                  <div key={event.id} className="admin-event-card">
                    <div className="event-card">
                      <div className="event-header">
                        <h3 className="event-title">{event.title}</h3>
                      </div>
                      <div className="event-details">
                        <div className="event-date">
                          <strong>Date:</strong>{' '}
                          {new Date(event.date).toLocaleDateString('en-MY', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            timeZone: 'Asia/Kuala_Lumpur',
                          })}
                        </div>
                        <div className="event-slots">
                          <strong>Available Slots:</strong>{' '}
                          <span className={event.current_attendees >= event.max_attendees ? 'full' : 'available'}>
                            {event.max_attendees - event.current_attendees} / {event.max_attendees}
                          </span>
                        </div>
                        <div className="event-registrations-count">
                          <strong>Total Registrations:</strong> {event.current_attendees}
                        </div>
                      </div>
                    </div>
                    <div className="admin-event-actions">
                      <Button
                        onClick={() => navigate(`/dashboard/events/${event.id}/registrations`)}
                        variant="primary"
                        className="view-registrations-btn"
                      >
                        View Registrations
                      </Button>
                      <Button
                        onClick={() => handleDelete(event.id)}
                        variant="secondary"
                        disabled={deleteLoading === event.id || event.current_attendees > 0}
                        className="delete-btn"
                      >
                        {deleteLoading === event.id
                          ? 'Deleting...'
                          : event.current_attendees > 0
                          ? 'Cannot Delete (Has Registrations)'
                          : 'Delete Event'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

