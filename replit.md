# FlowBuilder - Questionnaire Flow Editor

## Overview

FlowBuilder is a web-based admin application for managing questionnaires with editable flow rules. The system allows administrators to import, edit, and configure dynamic questionnaire logic stored in Supabase. The application features a three-panel editor interface for managing questions and their conditional flow rules.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: Zustand for complex editor state, React Query for server state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Build Tool**: Vite with custom plugins for Replit integration

### Backend Architecture
- **Runtime**: Node.js with Express
- **Purpose**: Serves static frontend assets and provides a minimal health check API
- **Primary Data Access**: Client-side Supabase SDK (not server-side API routes)
- **Build**: esbuild bundles the server for production

### Data Layer
- **Primary Database**: Supabase (PostgreSQL-based BaaS)
- **ORM**: Drizzle ORM with PostgreSQL dialect for schema definitions
- **Schema Validation**: Zod schemas for questionnaire JSON structure validation
- **Client Access**: Direct Supabase client from the browser using `@supabase/supabase-js`

### Key Design Decisions

**Client-Side Data Architecture**
- The application primarily uses Supabase's JavaScript client directly from the React frontend
- Server-side Express routes are minimal (health check only)
- This simplifies the architecture by leveraging Supabase's built-in authentication and real-time capabilities

**Three-Panel Editor Layout**
- Left panel: Question list with reordering capabilities
- Center panel: Question property editor (type, text, options, validations)
- Right panel: Flow rules editor for conditional logic (SALTO, EXIBIR, ENCERRAR)

**Questionnaire Structure**
- Questionnaires are stored as JSON with a defined schema
- Flow rules (`regras_fluxo`) are stored separately and linked by question ID
- Supports multiple question types: text, single choice, multiple choice, number, date, informative

### Authentication
- Supabase Auth handles user authentication
- Protected routes redirect unauthenticated users to login
- Session state managed via `useAuth` hook

## External Dependencies

### Supabase Integration
- **Purpose**: Authentication, database, and real-time data
- **Configuration**: Requires `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` environment variables
- **Tables Used**: `regras_fluxo` (flow rules), `usuarios` (user roles)

### Database (PostgreSQL)
- **Connection**: Requires `DATABASE_URL` environment variable for Drizzle ORM
- **Migrations**: Located in `/migrations` directory, managed via `drizzle-kit push`
- **Schema**: Defined in `shared/schema.ts`

### Key NPM Packages
- `@supabase/supabase-js`: Supabase client for auth and data
- `drizzle-orm`: Type-safe ORM for schema definitions
- `zustand`: Lightweight state management for editor
- `react-hook-form` + `zod`: Form handling with validation
- `recharts`: Analytics charts for reporting features
- Radix UI primitives: Accessible component foundations