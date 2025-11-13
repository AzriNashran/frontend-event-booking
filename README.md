## Tech Stack

- React 18.2.0
- Vite 5.2.0
- React Router DOM 6.23.1
- Axios 1.7.2 (for API calls)

## Setup Instructions

### Prerequisites

- Node.js 18.14.1 or higher

### Installation

1. Navigate to the frontend directory:
```bash
cd frontend-event-booking
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. The app will be available at `http://localhost:5173` (or the port Vite assigns)

### Backend Configuration

The frontend is configured to connect to the Laravel backend API at:
- **Base URL**: `http://localhost:8000/api`

To change the API URL, update the `API_BASE_URL` constant in:
- `src/services/api.js`
- `src/services/auth.js`

## Features Implementation

### User Features
- Browse all available events
- Filter events by date range (start date and optional end date)
- Search events by title
- Register for events with name and email
- Real-time registration status check (debounced)
- Validation to prevent duplicate registrations
- Clear error messages and loading states

### Admin Features
- Secure admin login with token-based authentication
- Create new events with title, date, and max attendees
- Delete events (only if no registrations exist)
- View all event registrations in a table format
- Protected routes requiring authentication
- Automatic logout on token expiration

### Validation Rules
- All fields (name, email) are required
- Email format validation
- User cannot register for multiple events on the same date (enforced by backend)
- Registration button disabled when event is full
- Real-time duplicate registration check

### UX Features
- React functional components with hooks
- Proper error/loading state handling
- Clean component structure
- Modal-based registration form
- Success/error message display
- Responsive design
- Dark green color scheme matching brand

## Development Notes

- The app uses React functional components and hooks throughout
- State management is handled with React's useState and useEffect hooks
- Routing is managed with React Router DOM
- Authentication tokens are stored in localStorage
- API calls use Axios with interceptors for automatic token attachment
- Error handling includes both client-side validation and API error responses
- The UI automatically refreshes event data after successful registration to update available slots
- Date formatting uses Malaysia Kuala Lumpur timezone (Asia/Kuala_Lumpur)
