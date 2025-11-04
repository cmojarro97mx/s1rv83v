# Survey Management Dashboard

## Overview

A full-stack web application for creating, managing, and analyzing surveys. The platform enables users to build custom surveys with various question types, share them via public URLs, collect responses with optional contact information, and view detailed analytics. Built with a modern tech stack featuring React, Express, TypeScript, and PostgreSQL.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Routing**
- React 18 with TypeScript for type-safe component development
- Wouter for lightweight client-side routing
- Single Page Application (SPA) architecture with conditional route rendering based on authentication state

**State Management**
- TanStack Query (React Query) for server state management and caching
- React Context API for authentication state and theme management
- Local component state with React hooks for UI interactions

**UI Component System**
- Radix UI primitives for accessible, unstyled components
- shadcn/ui component library with custom theming (New York style variant)
- Tailwind CSS for utility-first styling with custom design tokens
- Light/dark theme support with CSS variables and class-based switching

**Form Handling**
- React Hook Form for performant form state management
- Zod for schema validation integrated via @hookform/resolvers
- Drizzle-Zod for automatic schema generation from database models

**Design System**
- Custom CSS variables for theming (`--primary`, `--background`, `--card-border`, etc.)
- Elevation system using rgba overlays (`--elevate-1`, `--elevate-2`)
- Responsive design with mobile-first approach (breakpoints: md, lg)
- Typography system with Google Fonts (Inter, Roboto, Roboto Mono)

### Backend Architecture

**Server Framework**
- Express.js for REST API endpoints
- Session-based authentication using express-session
- HTTP-only cookies for secure session management

**Authentication & Security**
- bcrypt.js for password hashing
- Session middleware with configurable cookie settings (secure flag, httpOnly, maxAge)
- Route-level authentication middleware (`requireAuth`)
- CSRF protection via session secrets

**Storage Layer**
- Interface-based storage abstraction (`IStorage`) for flexibility
- In-memory storage implementation (`MemStorage`) for development/testing
- Designed for easy migration to persistent database implementations
- UUID-based entity identification using crypto.randomUUID()

**API Design**
- RESTful endpoint structure with resource-based URLs
- Consistent response format with error handling
- Request logging middleware with performance metrics
- Body parsing for JSON and URL-encoded data with raw body capture

### Database Architecture

**ORM & Schema**
- Drizzle ORM for type-safe database queries
- PostgreSQL as the target database (configured for Neon serverless)
- Schema-first development with automatic TypeScript type inference
- Migration management via Drizzle Kit

**Data Models**
- **Users**: Authentication credentials with bcrypt-hashed passwords
- **Surveys**: Survey metadata with unique public URLs, ownership, and active status
- **Questions**: Polymorphic question data with JSONB storage for type-specific options
- **Responses**: Survey answers stored as JSONB for flexible schema
- **Contacts**: Optional WhatsApp contact information captured during submissions

**Relationships**
- One-to-many: User → Surveys
- One-to-many: Survey → Questions
- One-to-many: Survey → Responses
- One-to-many: Survey → Contacts
- Cascade deletion on user removal for data integrity

**Schema Design Principles**
- Use of VARCHAR for UUIDs with server-side generation
- JSONB columns for flexible, schemaless data (question options, response answers)
- Timestamp tracking (createdAt, updatedAt) for audit trails
- Boolean flags for soft state management (isActive)

### Development Architecture

**Build System**
- Vite for fast development server with HMR (Hot Module Replacement)
- esbuild for production server bundling (ESM output)
- Separate build processes for client and server
- TypeScript compilation with path aliases (`@/`, `@shared/`)

**Project Structure**
- Monorepo structure with shared types between client and server
- `/client` - React frontend application
- `/server` - Express backend application  
- `/shared` - Shared schema definitions and types
- Path alias resolution configured in both tsconfig and Vite

**Development Tools**
- Replit-specific plugins for runtime error overlay and development banner
- TypeScript strict mode for enhanced type checking
- Incremental compilation with build info caching

## External Dependencies

### UI & Component Libraries
- **Radix UI**: Headless component primitives (20+ components including Dialog, Dropdown, Select, Tabs)
- **shadcn/ui**: Pre-built component implementations with Tailwind styling
- **Lucide React**: Icon library for consistent iconography
- **class-variance-authority**: Type-safe variant management for components
- **tailwind-merge**: Intelligent Tailwind class merging utility

### Data Visualization
- **Chart.js**: Canvas-based charting library for survey analytics
- **react-chartjs-2**: React wrapper for Chart.js integration

### Form & Validation
- **React Hook Form**: Performance-optimized form state management
- **Zod**: TypeScript-first schema validation
- **drizzle-zod**: Bridge between Drizzle schemas and Zod validators
- **libphonenumber-js**: International phone number validation for WhatsApp contacts

### Database & ORM
- **Drizzle ORM**: TypeScript ORM with SQL-like query builder
- **@neondatabase/serverless**: Serverless PostgreSQL driver for Neon
- **Drizzle Kit**: Migration and schema management tool
- **pg-core**: PostgreSQL column type definitions

### Authentication & Security
- **bcryptjs**: Password hashing with salt rounds
- **express-session**: Session middleware for Express
- **jsonwebtoken**: JWT token generation (type definitions included)

### Development Environment
- **Vite**: Next-generation frontend build tool
- **Replit Plugins**: Runtime error modal, cartographer, dev banner for Replit environment
- **PostCSS & Autoprefixer**: CSS processing pipeline

### TypeScript & Build
- **TypeScript**: Static type checking across full stack
- **tsx**: TypeScript execution engine for Node.js
- **esbuild**: Fast JavaScript bundler for production builds

### Routing & State
- **Wouter**: Minimalist routing library (~1.2KB)
- **TanStack Query**: Powerful async state management with caching

### Styling
- **Tailwind CSS**: Utility-first CSS framework
- **clsx**: Utility for constructing className strings
- **tailwindcss-animate**: Animation utilities for Tailwind