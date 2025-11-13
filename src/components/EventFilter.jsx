import React from 'react';
import Button from './Button';

const EventFilter = ({ onFilterChange, onClearFilter, startDate, endDate, searchTerm }) => {
  const handleStartDateChange = (e) => {
    const date = e.target.value;
    onFilterChange({ startDate: date, endDate, searchTerm });
  };

  const handleEndDateChange = (e) => {
    const date = e.target.value;
    onFilterChange({ startDate, endDate: date, searchTerm });
  };

  const handleSearchChange = (e) => {
    const search = e.target.value;
    onFilterChange({ startDate, endDate, searchTerm: search });
  };

  const handleClear = () => {
    onClearFilter();
  };

  const hasActiveFilter = startDate || endDate || searchTerm;

  return (
    <div className="event-filter">
      <div className="filter-controls">
        <div className="filter-input-group search-group">
          <label htmlFor="search-title">Search Event Title</label>
          <input
            type="text"
            id="search-title"
            name="search-title"
            value={searchTerm || ''}
            onChange={handleSearchChange}
            className="search-input"
            placeholder="Enter event title..."
          />
        </div>
        <div className="filter-input-group">
          <label htmlFor="start-date">From Date</label>
          <input
            type="date"
            id="start-date"
            name="start-date"
            value={startDate || ''}
            onChange={handleStartDateChange}
            className="date-input"
          />
        </div>
        <div className="filter-input-group">
          <label htmlFor="end-date">
            To Date <span className="optional">(optional)</span>
          </label>
          <input
            type="date"
            id="end-date"
            name="end-date"
            value={endDate || ''}
            onChange={handleEndDateChange}
            className="date-input"
            min={startDate || undefined}
          />
        </div>
        {hasActiveFilter && (
          <div className="filter-actions">
            <Button
              onClick={handleClear}
              variant="secondary"
              className="clear-filter-btn"
            >
              Clear
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventFilter;
