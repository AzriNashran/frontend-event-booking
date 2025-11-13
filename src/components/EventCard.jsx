import React from 'react';
import Button from './Button';

const EventCard = ({ event, onRegister }) => {
  const availableSlots = event.max_attendees - event.current_attendees;
  const isFull = availableSlots <= 0;
  const formattedDate = new Date(event.date).toLocaleDateString('en-MY', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Kuala_Lumpur',
  });

  return (
    <div className={`event-card ${isFull ? 'full' : ''}`}>
      <div className="event-header">
        <h3 className="event-title">{event.title}</h3>
      </div>
      <div className="event-details">
        <div className="event-date">
          <strong>Date:</strong> {formattedDate}
        </div>
        <div className="event-slots">
          <strong>Available Slots:</strong>{' '}
          <span className={isFull ? 'full' : 'available'}>
            {availableSlots} / {event.max_attendees}
          </span>
        </div>
      </div>
      <div className="event-actions">
        <Button
          onClick={() => onRegister(event)}
          disabled={isFull}
          variant={isFull ? 'disabled' : 'primary'}
        >
          {isFull ? 'Event Full' : 'Register'}
        </Button>
      </div>
    </div>
  );
};

export default EventCard;

