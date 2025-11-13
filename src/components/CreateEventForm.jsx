import React, { useState } from 'react';
import { eventService } from '../services/api';
import InputField from './InputField';
import Button from './Button';

const CreateEventForm = ({ onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    date: '',
    max_attendees: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
    setError(null);
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Event title is required';
    }

    if (!formData.date) {
      newErrors.date = 'Event date is required';
    } else {
      const selectedDate = new Date(formData.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selectedDate < today) {
        newErrors.date = 'Event date must be today or in the future';
      }
    }

    if (!formData.max_attendees) {
      newErrors.max_attendees = 'Maximum attendees is required';
    } else {
      const maxAttendees = parseInt(formData.max_attendees);
      if (isNaN(maxAttendees) || maxAttendees < 1) {
        newErrors.max_attendees = 'Maximum attendees must be at least 1';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await eventService.createEvent({
        title: formData.title.trim(),
        date: formData.date,
        max_attendees: parseInt(formData.max_attendees),
      });

      if (result.success) {
        setFormData({
          title: '',
          date: '',
          max_attendees: '',
        });
        onSuccess(result.data);
      } else {
        setError(result.message || 'Failed to create event.');
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        'Failed to create event. Please try again.';
      setError(errorMessage);
      console.error('Create event error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Set minimum date to today
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="create-event-form-container">
      <div className="create-event-form">
        <div className="form-header">
          <h2>Create New Event</h2>
          {onCancel && (
            <button className="close-button" onClick={onCancel} aria-label="Close">
              ×
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <InputField
            label="Event Title"
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            error={errors.title}
            placeholder="Enter event title"
            required
          />

          <div className="input-field">
            <label htmlFor="date">
              Event Date <span className="required">*</span>
            </label>
            <input
              type="date"
              id="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              min={today}
              className={`date-input ${errors.date ? 'error' : ''}`}
            />
            {errors.date && <span className="error-message">{errors.date}</span>}
          </div>

          <InputField
            label="Maximum Attendees"
            type="number"
            name="max_attendees"
            value={formData.max_attendees}
            onChange={handleChange}
            error={errors.max_attendees}
            placeholder="Enter maximum number of attendees"
            required
          />

          {error && (
            <div className="form-error">
              <p>{error}</p>
            </div>
          )}

          <div className="form-actions">
            {onCancel && (
              <Button
                type="button"
                onClick={onCancel}
                variant="secondary"
                disabled={loading}
              >
                Cancel
              </Button>
            )}
            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Event'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEventForm;

