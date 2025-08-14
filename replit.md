# Overview

This is an SMF-branded ESCF (Embedded Supply Chain Finance) portal providing a simplified supplier registration system. The application has been completely rebuilt from a complex loan application system into a focused 5-page workflow: landing page with SMF branding, PDPA/DPA consent forms, supplier profile application, business document upload (18 document types), and thank you confirmation page. Built as a full-stack web application with modern React frontend and Express backend.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for fast development and building
- **UI Components**: Shadcn/ui component library built on Radix UI primitives for consistent, accessible interface components
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management, caching, and data synchronization
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **File Uploads**: Uppy with AWS S3 integration for direct-to-cloud file uploads

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript throughout the stack for type safety
- **API Design**: RESTful API with dedicated routes for companies, applications, banking info, financial data, buyer relations, invoices, and documents
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations and schema management
- **Development**: Hot module replacement in development with Vite middleware integration

## SMF ESCF Portal Workflow
The application implements a simplified 5-page supplier registration workflow:
1. **Landing Page**: SMF-branded homepage with registration call-to-action and feature overview
2. **Consent Forms**: PDPA and DPA acceptance with detailed terms and conditions
3. **Supplier Profile**: Comprehensive business information form (company details, contact info, business data)
4. **Business Documents**: Upload interface for 18 business document types (4 required, 14 optional)
5. **Thank You Page**: Application summary, next steps, and contact information

## Data Storage Solutions
- **In-Memory Storage**: MemStorage implementation for development and prototyping
- **File Storage**: Google Cloud Storage with object storage service integration
- **Schema Management**: Simplified schema with Consent, SupplierProfile, and BusinessDocument entities in `/shared/schema.ts` with Zod validation
- **Object Storage**: Pre-configured with default bucket and public/private directories

## File Management & Storage
- **Object Storage**: Google Cloud Storage with Replit sidecar integration for authentication
- **Upload Strategy**: Direct-to-cloud uploads using presigned URLs to minimize server load
- **Access Control**: Custom ACL (Access Control List) system for fine-grained file permissions
- **File Types**: Support for certificates, licenses, financial statements, tax documents, and contracts

## SMF Branding & Design
- **Brand Colors**: SMF blue primary color (hsl(210 100% 50%)) with professional styling
- **Typography**: Inter font family with custom SMF brand classes
- **Components**: Styled progress indicators, document upload cards, and branded UI elements
- **Layout**: Responsive design with consistent SMF header, footer, and navigation

# External Dependencies

## Cloud Services
- **Google Cloud Storage**: Primary file storage with authentication via Replit sidecar
- **Neon Database**: Managed PostgreSQL hosting with connection pooling

## Authentication & Security
- **Replit Sidecar**: Service integration for Google Cloud authentication tokens
- **Custom ACL System**: File-level access control with group-based permissions

## Development Tools
- **Vite**: Frontend build tool and development server
- **Drizzle Kit**: Database schema management and migrations
- **TypeScript**: Type safety across the entire application stack

## UI & Component Libraries
- **Radix UI**: Accessible component primitives
- **Shadcn/ui**: Pre-built component library
- **Lucide React**: Icon system
- **Tailwind CSS**: Utility-first styling framework

## Form & Validation
- **React Hook Form**: Form state management
- **Zod**: Schema validation and type inference
- **@hookform/resolvers**: Integration between React Hook Form and Zod

## File Upload & Processing
- **Uppy**: File upload library with dashboard interface
- **AWS S3 Uppy Plugin**: Direct-to-cloud upload capabilities