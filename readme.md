# NeuroNova Mental Health Platform

A comprehensive mental health platform designed specifically for college students, featuring mood tracking, AI-powered support, peer community features, and crisis management capabilities.

## Features

### For Students
- **Mood Tracking**: Daily mood logging with sentiment analysis
- **Journal Entries**: Private journaling with AI-powered insights
- **Peer Forum**: Anonymous community discussions
- **Counselor Booking**: Schedule sessions with available counselors
- **SOS Alerts**: Emergency crisis response system
- **Gamification**: Points, badges, and achievement tracking

### For Counselors
- **Session Management**: View and manage student appointments
- **SOS Response**: Real-time crisis alert notifications
- **Student Profiles**: Access to mood logs and journal insights
- **Availability Management**: Set working hours and specializations

### For Administrators
- **Analytics Dashboard**: Campus-wide mental health trends
- **User Management**: Manage students, counselors, and permissions
- **Crisis Monitoring**: Track and respond to SOS alerts
- **Resource Management**: Manage mental health resources

## Tech Stack

### Frontend
- **React** with TypeScript
- **Vite** for build tooling
- **Shadcn/UI** components with Radix UI
- **Tailwind CSS** for styling
- **TanStack React Query** for state management
- **Wouter** for routing

### Backend
- **Node.js** with Express.js
- **TypeScript** with ES modules
- **JWT** authentication with role-based access
- **WebSocket** for real-time features
- **RESTful API** design

### Database
- **PostgreSQL** database
- **Drizzle ORM** for type-safe operations
- **Drizzle Kit** for schema management

## Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL 16+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd NeuroNova
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp app.env.example app.env
   # Edit app.env with your database credentials
   ```

4. **Set up the database**
   ```bash
   npm run db:push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:5000`

## Project Structure

```
NeuroNova/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── hooks/         # Custom React hooks
│   │   └── lib/           # Utility functions
├── server/                 # Express backend
│   ├── routes.ts          # API routes
│   ├── storage.ts         # Database operations
│   └── db.ts              # Database connection
├── shared/                 # Shared types and schemas
│   └── schema.ts          # Database schema
└── app.env                # Environment variables
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Mood Tracking
- `POST /api/mood` - Create mood log
- `GET /api/mood` - Get mood logs

### Journal
- `POST /api/journal` - Create journal entry
- `GET /api/journal` - Get journal entries

### Sessions
- `POST /api/sessions` - Book a session
- `GET /api/sessions` - Get sessions

### SOS Alerts
- `POST /api/sos` - Create SOS alert
- `GET /api/sos` - Get active alerts
- `PATCH /api/sos/:id/acknowledge` - Acknowledge alert

## Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run db:push` - Push database schema changes

### Database Management
- `npm run db:push` - Apply schema changes to database
- `npm run check` - Type check the codebase

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details