# Overview

This is a supply chain finance application that provides embedded financing solutions for businesses. The system implements a comprehensive KYC (Know Your Customer) and loan application process with multi-step forms, document management, risk assessment, and file storage capabilities. Built as a full-stack web application, it enables companies to apply for supplier financing through a streamlined digital workflow.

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

## Multi-Step Application Flow
The application implements a 5-step loan application process:
1. **Company Information**: KYC data collection and company registration
2. **Financial Data**: Banking information, financial statements, and credit lines
3. **Buyer Relations**: Customer relationships and invoice management
4. **Documents**: Required document uploads with validation
5. **Review & Submit**: Final review and application submission

## Data Storage Solutions
- **Primary Database**: PostgreSQL hosted on Neon with connection pooling
- **ORM**: Drizzle for schema definition, migrations, and type-safe queries
- **File Storage**: Google Cloud Storage for document and file management
- **Schema Management**: Centralized schema definitions in `/shared/schema.ts` with Zod validation

## File Management & Storage
- **Object Storage**: Google Cloud Storage with Replit sidecar integration for authentication
- **Upload Strategy**: Direct-to-cloud uploads using presigned URLs to minimize server load
- **Access Control**: Custom ACL (Access Control List) system for fine-grained file permissions
- **File Types**: Support for certificates, licenses, financial statements, tax documents, and contracts

## Risk Assessment System
- **Automated Scoring**: Risk assessment algorithms based on financial data, company information, and document completeness
- **Risk Grading**: Multi-tier risk classification system
- **Real-time Updates**: Dynamic risk score calculation as application data is updated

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