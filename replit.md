# Tournament Creation & Management Web App

## Overview

A production-ready MVP for a Tournament Creation & Management web app that enables organizers to create, manage, and run tournaments for both sports and esports. The application supports multiple tournament formats (playoff, group stage, Swiss system), participant management, match scheduling, and real-time score reporting. Built with a modern full-stack architecture optimized for scalability and user experience.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and developer experience
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: Zustand for global state with persistence middleware for wizard state
- **Styling**: TailwindCSS with custom design system using CSS variables for theming
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent, accessible design
- **Build Tool**: Vite for fast development and optimized production builds
- **Component Strategy**: Modular component architecture with separate concerns for layout, UI primitives, and business logic

### Backend Architecture
- **Runtime**: Node.js with Express.js for REST API
- **API Design**: Versioned REST endpoints (/api/v1/) with standardized response formats
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Request Validation**: Zod schemas for runtime type validation on API boundaries
- **Error Handling**: Centralized error middleware with structured error responses
- **Logging**: Request/response logging with performance metrics

### Data Storage Solutions
- **Database**: PostgreSQL configured through Drizzle with migrations
- **Schema Design**: Normalized relational schema supporting tournaments, participants, matches, teams, and scoring
- **Connection**: Neon Database serverless PostgreSQL for cloud deployment
- **Type Safety**: Full TypeScript integration from database schema to frontend components

### Tournament Management System
- **Tournament Formats**: Support for playoff brackets, group stages, and Swiss system tournaments
- **Seeding System**: Manual and automatic seeding with drag-and-drop reordering
- **Match Scheduling**: Automated scheduling service with venue and time conflict resolution
- **Score Reporting**: Real-time score entry with event tracking and verification workflows
- **Bracket Generation**: Dynamic bracket creation based on participant count and tournament format

### Real-time Features
- **Query Management**: TanStack Query for server state synchronization and caching
- **Optimistic Updates**: Client-side state updates with server reconciliation
- **Live Updates**: Real-time match status and score updates through polling strategy

### Authentication & Authorization
- **Session Management**: PostgreSQL session store with connect-pg-simple
- **Role-based Access**: Visitor, Participant, Organizer, and Admin role hierarchy
- **Security**: CSRF protection and secure session configuration

## External Dependencies

### Core Infrastructure
- **Database**: Neon Database (serverless PostgreSQL)
- **CDN**: Unsplash API for tournament and discipline imagery
- **Fonts**: Google Fonts (Montserrat, Inter, Geist Mono, Fira Code)

### Development Tools
- **Package Manager**: npm with lockfile for reproducible builds
- **Code Quality**: ESLint and Prettier for code formatting and linting
- **Testing**: Vitest for unit testing utilities and business logic
- **Development Server**: Vite with HMR and error overlay for development experience

### Third-party Libraries
- **UI Framework**: Radix UI for accessible component primitives
- **Drag & Drop**: Hello Pangea DnD for participant seeding interface
- **Date Handling**: date-fns for tournament scheduling and timezone management
- **Form Management**: React Hook Form with Zod resolver for type-safe forms
- **Icons**: Lucide React for consistent iconography

### API Integrations
- **Image Assets**: Unsplash integration for tournament branding and discipline imagery
- **Timezone Support**: Built-in timezone handling for global tournament scheduling
- **Session Storage**: PostgreSQL-based session management for user authentication