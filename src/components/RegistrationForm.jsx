import React, { useState, useEffect, useRef } from 'react';
import { eventService } from '../services/api';
import InputField from './InputField';
import Button from './Button';

const RegistrationForm = ({ event, onSuccess, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [checkingRegistration, setCheckingRegistration] = useState(false);
  const [registrationStatus, setRegistrationStatus] = useState(null);
  const checkTimeoutRef = useRef(null);

  // Check registration status when email changes
  useEffect(() => {
    if (checkTimeoutRef.current) {
      clearTimeout(checkTimeoutRef.current);
    }

    if (formData.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setCheckingRegistration(true);
      setRegistrationStatus(null);

      checkTimeoutRef.current = setTimeout(async () => {
        try {
          const response = await eventService.checkRegistration(
            formData.email.trim(),
            event.id
          );
          setRegistrationStatus(response);
        } catch (err) {
          console.error('Error checking registration:', err);
          setRegistrationStatus(null);
        } finally {
          setCheckingRegistration(false);
        }
      }, 500);
    } else {
      setRegistrationStatus(null);
      setCheckingRegistration(false);
    }

    return () => {
      if (checkTimeoutRef.current) {
        clearTimeout(checkTimeoutRef.current);
      }
    };
  }, [formData.email, event.id]);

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
    setSubmitError(null);
    if (name === 'email') {
      setRegistrationStatus(null);
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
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
    setSubmitError(null);

    try {
      const response = await eventService.register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        event_id: event.id,
      });

      if (response.success) {
        setSuccess(true);
        setTimeout(() => {
          onSuccess();
        }, 2000);
      } else {
        setSubmitError(response.message || 'Registration failed. Please try again.');
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Registration failed. Please try again.';
      setSubmitError(errorMessage);
      console.error('Registration error:', err.response?.data || err);
    } finally {
      setLoading(false);
    }
  };

  const formattedDate = new Date(event.date).toLocaleDateString('en-MY', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Kuala_Lumpur',
  });

  if (success) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content success" onClick={(e) => e.stopPropagation()}>
          <div className="success-icon"></div>
          <h2>Registration Successful!</h2>
          <p>You have successfully registered for {event.title}.</p>
          <p className="event-date">Date: {formattedDate}</p>
          <Button onClick={onClose} variant="primary">
            Close
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Register for Event</h2>
          <button className="close-button" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <div className="event-info">
          <h3>{event.title}</h3>
          <p>Date: {formattedDate}</p>
        </div>

        <form onSubmit={handleSubmit} className="registration-form">
          <InputField
            label="Full Name"
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            error={errors.name}
            placeholder="Enter your full name"
            required
          />

          <InputField
            label="Email Address"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            placeholder="Enter your email address"
            required
          />

          {/* Registration Status Check */}
          {checkingRegistration && formData.email && (
            <div className="registration-check">
              <p className="checking">Checking registration status...</p>
            </div>
          )}

          {registrationStatus && !checkingRegistration && formData.email && (
            <div
              className={
                registrationStatus.registered
                  ? 'registration-status registered'
                  : 'registration-status available'
              }
            >
              <p>
                {registrationStatus.message}
              </p>
            </div>
          )}

          {submitError && (
            <div className="submit-error">
              <p>{submitError}</p>
            </div>
          )}

          <div className="form-actions">
            <Button
              type="button"
              onClick={onClose}
              variant="secondary"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={loading || (registrationStatus && registrationStatus.registered)}
            >
              {loading ? 'Registering...' : 'Register'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegistrationForm;

