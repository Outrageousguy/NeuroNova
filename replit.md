# NeuroNova Mental Health Platform

## Overview

NeuroNova is a comprehensive mental health platform designed specifically for college students. The platform serves three distinct user types: Students, Counselors, and Administrators, each with tailored dashboards and functionality. The system focuses on providing daily mood tracking, AI-powered chatbot support, peer community features, counselor booking systems, and crisis management capabilities.

The platform emphasizes student wellness through gamification, sentiment analysis of journal entries, and real-time crisis response mechanisms. It includes features like anonymous peer forums, session management, and comprehensive analytics for administrators to monitor campus-wide mental health trends.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/UI components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack React Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Real-time Communication**: WebSocket integration for live updates

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Authentication**: JWT-based authentication with role-based access control
- **Real-time Features**: WebSocket server for SOS alerts and live notifications
- **API Design**: RESTful API endpoints with role-based middleware protection

### Database Layer
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon serverless hosting
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Connection**: Connection pooling with @neondatabase/serverless

### Data Models
The system implements a comprehensive schema with the following key entities:
- **Users**: Base user authentication and profile information
- **Students**: Extended student profiles with credits and emergency contacts
- **Counselors**: Professional profiles with specializations and availability
- **Administrators**: Administrative users with department and permissions
- **Mood Logs**: Daily mood tracking with sentiment scores
- **Journal Entries**: Private journaling with AI sentiment analysis
- **Sessions**: Counselor-student appointment management
- **Forum Posts**: Anonymous peer community discussions
- **SOS Alerts**: Crisis management and emergency response tracking
- **Gamification**: Points, badges, and achievement tracking

### Authentication & Authorization
- **JWT Tokens**: Secure token-based authentication stored in localStorage
- **Role-Based Access**: Three-tier permission system (student/counselor/administrator)
- **Protected Routes**: Client-side route protection based on user roles
- **Middleware**: Server-side authentication middleware for API endpoints

### Real-time Features
- **WebSocket Server**: Dedicated WebSocket connection for live updates
- **SOS Alerts**: Immediate notification system for crisis situations
- **Session Updates**: Real-time counselor availability and booking updates
- **Connection Management**: User-specific WebSocket connection tracking

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connectivity
- **drizzle-orm**: Type-safe database ORM
- **@tanstack/react-query**: Server state management and caching
- **jsonwebtoken**: JWT token generation and verification
- **bcrypt**: Password hashing and security
- **ws**: WebSocket server implementation

### UI & Styling
- **@radix-ui/***: Accessible UI component primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Variant-based component styling
- **lucide-react**: Icon library

### Development Tools
- **tsx**: TypeScript execution for development
- **esbuild**: Fast JavaScript bundler for production
- **vite**: Frontend build tool and development server
- **@replit/vite-plugin-runtime-error-modal**: Development error handling

### Session Management
- **connect-pg-simple**: PostgreSQL session store
- **express-session**: Session middleware for Express

### Date & Utility Libraries
- **date-fns**: Date manipulation and formatting
- **zod**: Runtime type validation
- **clsx**: Conditional className utility