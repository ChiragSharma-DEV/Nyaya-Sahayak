# Frontend Implementation Plan: Nyaya-Sahayak

## Overview

This implementation plan is specifically designed for the frontend team to build the Nyaya-Sahayak web application independently. The frontend will be built with React and TypeScript, using mock API endpoints initially, which will be replaced with real backend endpoints later.

The application provides five core features:
1. Document Upload & Processing
2. Contradiction Analysis
3. Legal Research
4. Automated Document Drafting
5. Vernacular Translation

## Tech Stack

- **Framework**: React 18+ with TypeScript
- **Routing**: React Router v6
- **State Management**: Context API + React Query for server state
- **UI Components**: Material-UI (MUI) or Tailwind CSS + Headless UI
- **Form Handling**: React Hook Form + Zod validation
- **HTTP Client**: Axios with interceptors
- **Authentication**: AWS Amplify (Cognito integration)
- **File Upload**: react-dropzone
- **Code Editor**: Monaco Editor (for draft editing)
- **Build Tool**: Vite
- **Testing**: Vitest + React Testing Library
- **Deployment**: Amazon S3 + CloudFront (configured via AWS CDK)

## Mock API Specification

All API endpoints should be mocked initially using MSW (Mock Service Worker) or a simple Express mock server.

### Base URL
```
Development: http://localhost:3001/api
Production: https://api.nyaya-sahayak.in/api
```

### Authentication Endpoints
```typescript
POST /auth/login
POST /auth/register
POST /auth/logout
POST /auth/refresh-token
POST /auth/forgot-password
POST /auth/reset-password
GET  /auth/user
```

### Document Endpoints
```typescript
POST   /documents/upload          // Upload document
GET    /documents                 // List user documents
GET    /documents/:id             // Get document details
DELETE /documents/:id             // Delete document
GET    /documents/:id/status      // Get processing status
```

### Contradiction Analysis Endpoints
```typescript
POST /analysis/contradictions     // Submit analysis request
GET  /analysis/contradictions/:id // Get analysis results
GET  /analysis/contradictions/:id/export // Export report
```

### Legal Research Endpoints
```typescript
POST /research/search             // Submit search query
GET  /research/document/:id       // Get legal document
POST /research/summary            // Generate summary
```

### Draft Generation Endpoints
```typescript
GET  /drafts/templates            // Get available templates
POST /drafts/generate             // Generate draft
GET  /drafts/:id                  // Get draft
PUT  /drafts/:id                  // Update draft
POST /drafts/:id/export           // Export draft
```

### Translation Endpoints
```typescript
POST /translate                   // Translate document
GET  /translate/languages         // Get supported languages
GET  /translate/:id               // Get translation result
```

## Tasks

- [x] 1. Project Setup and Configuration
  - [x] 1.1 Initialize React project with Vite and TypeScript
    - Run `npm create vite@latest nyaya-sahayak-frontend -- --template react-ts`
    - Configure TypeScript with strict mode
    - Set up path aliases in tsconfig.json (@components, @utils, @types, etc.)
    - Configure Vite for environment variables
    - _Requirements: 9.1_

  - [x] 1.2 Install and configure core dependencies
    - Install React Router: `npm install react-router-dom`
    - Install React Query: `npm install @tanstack/react-query`
    - Install Axios: `npm install axios`
    - Install form libraries: `npm install react-hook-form zod @hookform/resolvers`
    - Install UI library: `npm install @mui/material @emotion/react @emotion/styled` OR `npm install -D tailwindcss postcss autoprefixer`
    - Install AWS Amplify: `npm install aws-amplify @aws-amplify/ui-react`
    - _Requirements: 9.1_

  - [x] 1.3 Set up project structure
    - Create folder structure:
      ```
      src/
        components/
          common/
          documents/
          analysis/
          research/
          drafts/
          translation/
          auth/
        pages/
        hooks/
        services/
        utils/
        types/
        contexts/
        config/
        assets/
      ```
    - Create index files for clean imports
    - _Requirements: 9.1_

  - [x] 1.4 Configure ESLint and Prettier
    - Install dev dependencies: `npm install -D eslint prettier eslint-config-prettier eslint-plugin-react`
    - Create .eslintrc.json with React and TypeScript rules
    - Create .prettierrc with formatting rules
    - Add lint scripts to package.json
    - _Requirements: 9.1_

  - [x] 1.5 Set up Mock Service Worker (MSW) for API mocking
    - Install MSW: `npm install -D msw`
    - Run `npx msw init public/ --save`
    - Create mock handlers in `src/mocks/handlers.ts`
    - Create mock data generators in `src/mocks/data.ts`
    - Set up MSW in development mode
    - _Requirements: 9.1_

- [x] 2. Core Infrastructure and Routing
  - [x] 2.1 Set up React Router with protected routes
    - Create route configuration in `src/config/routes.tsx`
    - Implement ProtectedRoute component for authenticated routes
    - Create route guards for role-based access (lawyer, judge, admin)
    - Set up lazy loading for code splitting
    - Define routes:
      - `/` - Landing page
      - `/login` - Login page
      - `/register` - Registration page
      - `/dashboard` - Main dashboard
      - `/documents` - Document management
      - `/analysis` - Contradiction analysis
      - `/research` - Legal research
      - `/drafts` - Document drafting
      - `/translate` - Translation
      - `/profile` - User profile
    - _Requirements: 9.1_

  - [x] 2.2 Create layout components
    - Create `MainLayout` component with header, sidebar, and content area
    - Create `AuthLayout` component for login/register pages
    - Implement responsive sidebar with navigation menu
    - Add breadcrumb navigation
    - Create footer component
    - _Requirements: 9.1, 9.3_

  - [x] 2.3 Set up global state management
    - Create AuthContext for user authentication state
    - Create ThemeContext for light/dark mode
    - Create NotificationContext for toast messages
    - Set up React Query client with default options
    - Configure query cache and stale time
    - _Requirements: 9.1_

  - [x] 2.4 Create API service layer
    - Create Axios instance with base configuration
    - Implement request interceptor for auth tokens
    - Implement response interceptor for error handling
    - Create service modules:
      - `authService.ts`
      - `documentService.ts`
      - `analysisService.ts`
      - `researchService.ts`
      - `draftService.ts`
      - `translationService.ts`
    - _Requirements: 9.1_

  - [x] 2.5 Create TypeScript type definitions
    - Define types in `src/types/`:
      - `auth.types.ts` - User, LoginRequest, RegisterRequest
      - `document.types.ts` - Document, DocumentMetadata, UploadStatus
      - `analysis.types.ts` - ContradictionReport, Contradiction, Evidence
      - `research.types.ts` - SearchQuery, SearchResult, LegalDocument
      - `draft.types.ts` - DraftRequest, GeneratedDraft, Template
      - `translation.types.ts` - TranslationRequest, TranslatedDocument
      - `api.types.ts` - ApiResponse, ApiError, PaginatedResponse
    - _Requirements: 9.1_

- [/] 3. Authentication and User Management
  - [x] 3.1 Implement AWS Amplify Cognito integration
    - Configure Amplify in `src/config/amplify.ts`
    - Set up Cognito User Pool configuration
    - Create authentication utilities
    - Implement token refresh logic
    - _Requirements: 9.1_

  - [x] 3.2 Create login page
    - Design login form with email and password fields
    - Implement form validation with Zod schema
    - Add "Remember me" checkbox
    - Add "Forgot password" link
    - Show loading state during authentication
    - Display error messages for failed login
    - Redirect to dashboard on successful login
    - _Requirements: 9.1, 9.5_

  - [x] 3.3 Create registration page
    - Design registration form with required fields:
      - Name, Email, Password, Confirm Password
      - Role selection (Lawyer, Judge, Legal Aid)
      - Organization (optional)
      - Bar Council ID (for lawyers)
    - Add password strength indicator
    - Implement email verification flow
    - _Requirements: 9.1, 9.5_

  - [ ] 3.4 Implement MFA setup interface
    - Create MFA enrollment page
    - Add QR code display for authenticator apps
    - Implement SMS-based MFA option
    - Create MFA verification component
    - Add backup codes generation and display
    - _Requirements: 9.1_

  - [x] 3.5 Create password reset flow
    - Design forgot password page
    - Implement email verification step
    - Create reset password form
    - Add password strength validation
    - Show success message and redirect to login
    - _Requirements: 9.1, 9.5_

  - [x] 3.6 Create user profile page
    - Display user information (name, email, role, organization)
    - Add profile editing functionality
    - Implement password change feature
    - Show usage statistics (documents uploaded, queries executed)
    - Add MFA management section
    - Display subscription tier and expiration
    - _Requirements: 9.1_

- [/] 4. Document Upload and Management
  - [x] 4.1 Create document upload component
    - Implement drag-and-drop file upload using react-dropzone
    - Add file type validation (PDF, JPEG, PNG only)
    - Add file size validation (max 100MB)
    - Show file preview before upload
    - Display upload progress bar
    - Show multiple file upload support
    - Add cancel upload functionality
    - _Requirements: 1.1, 9.2_

  - [x] 4.2 Create document list view
    - Design table/grid view for documents
    - Show document metadata (name, type, upload date, status)
    - Add sorting and filtering options
    - Implement pagination
    - Add search functionality
    - Show processing status indicators (processing, completed, failed)
    - Add bulk selection for multiple documents
    - _Requirements: 9.3_

  - [x] 4.3 Create document detail view
    - Display document information and metadata
    - Show processing status and progress
    - Display extracted text preview
    - Show page count and confidence scores
    - Add document actions (download, delete, share)
    - Display error messages for failed pages
    - _Requirements: 1.5, 9.3, 9.5_

  - [ ] 4.4 Implement document deletion
    - Add delete confirmation modal
    - Show warning about permanent deletion
    - Implement soft delete with undo option (48-hour window)
    - Update UI after successful deletion
    - Handle deletion errors gracefully
    - _Requirements: 6.5, 9.5_

  - [ ] 4.5 Create document sharing interface
    - Add share button with modal
    - Implement user search for sharing
    - Show list of users document is shared with
    - Add remove access functionality
    - Display sharing permissions
    - _Requirements: 9.3_

- [x] 5. Contradiction Analysis Interface
  - [x] 5.1 Create document selection interface
    - Design multi-document selector
    - Show list of user's uploaded documents
    - Add checkbox selection for multiple documents
    - Display document previews on hover
    - Add document type filters
    - Validate minimum 2 documents selected
    - _Requirements: 2.1, 9.3_

  - [x] 5.2 Create analysis request form
    - Add analysis type selector (witness statements, police reports, etc.)
    - Add optional analysis parameters
    - Show estimated processing time
    - Add submit button with loading state
    - Display cost estimate (if applicable)
    - _Requirements: 2.1, 9.3_

  - [x] 5.3 Create contradiction report viewer
    - Design report layout with sections
    - Display contradiction summary statistics
    - Show contradictions grouped by severity (critical, moderate, minor)
    - Use color coding for severity levels (red, yellow, green)
    - Implement collapsible sections for each contradiction
    - _Requirements: 2.2, 2.4, 9.3_

  - [x] 5.4 Implement highlighted text segments
    - Display conflicting text side-by-side
    - Highlight contradicting portions in different colors
    - Show line numbers and page references
    - Add tooltips with additional context
    - Implement click-to-expand for full context
    - _Requirements: 2.2, 9.3_

  - [x] 5.5 Create line-by-line reference navigation
    - Add navigation controls to jump between contradictions
    - Show source document references
    - Implement "Go to source" links
    - Add breadcrumb trail for navigation
    - Create mini-map for quick overview
    - _Requirements: 2.2, 9.3_

  - [x] 5.6 Add report export functionality
    - Add export button with format options (PDF, DOCX, JSON)
    - Generate downloadable report
    - Include all contradictions and evidence
    - Add timestamp and user information
    - Show export progress indicator
    - _Requirements: 2.5, 9.3_

- [x] 6. Legal Research Interface
  - [x] 6.1 Create search query input
    - Design search bar with autocomplete
    - Add advanced search toggle
    - Implement query suggestions
    - Add recent searches dropdown
    - Show search tips and examples
    - _Requirements: 3.1, 9.3_

  - [x] 6.2 Create advanced search filters
    - Add court filter (Supreme Court, High Court, District Court)
    - Add date range picker
    - Add legal section filter (IPC, BNS)
    - Add case type filter
    - Add relevance threshold slider
    - Implement filter chips for active filters
    - _Requirements: 3.1, 9.3_

  - [x] 6.3 Create search results display
    - Design result cards with key information
    - Show case name, court, date, citation
    - Display relevance score with visual indicator
    - Show snippet of relevant text
    - Add "Read more" expansion
    - Implement infinite scroll or pagination
    - _Requirements: 3.2, 3.3, 9.3_

  - [x] 6.4 Implement citation display
    - Format citations according to legal standards
    - Make citations clickable to view full document
    - Add "Copy citation" button
    - Show citation metadata (court, date, section)
    - Implement citation verification indicator
    - _Requirements: 3.3, 9.3_

  - [x] 6.5 Create legal document viewer
    - Design full-text document viewer
    - Implement text highlighting for search terms
    - Add table of contents navigation
    - Show document metadata sidebar
    - Add print and download options
    - Implement zoom and text size controls
    - _Requirements: 3.3, 9.3_

  - [x] 6.6 Add result export functionality
    - Add export button for search results
    - Support multiple formats (PDF, CSV, JSON)
    - Include citations and summaries
    - Add batch export for multiple results
    - Show export progress
    - _Requirements: 9.3_

- [x] 7. Automated Document Drafting Interface
  - [x] 7.1 Create document type selector
    - Design template gallery view
    - Show available templates (bail application, petition, notice, affidavit)
    - Display template previews
    - Add template descriptions
    - Show required fields for each template
    - _Requirements: 4.1, 9.3_

  - [x] 7.2 Create case facts input form
    - Design multi-section form for case details
    - Add party information fields (petitioner, respondent)
    - Add case number and court fields
    - Create rich text editor for facts description
    - Add relief sought field
    - Implement form validation
    - Add save draft functionality
    - _Requirements: 4.1, 9.3_

  - [x] 7.3 Create precedent selector
    - Add search interface for relevant precedents
    - Show suggested precedents based on case facts
    - Implement checkbox selection for multiple precedents
    - Display precedent summaries
    - Add manual precedent entry option
    - _Requirements: 4.2, 9.3_

  - [x] 7.4 Implement draft generation interface
    - Add "Generate Draft" button with loading state
    - Show generation progress indicator
    - Display estimated time remaining
    - Add cancel generation option
    - Show success message on completion
    - _Requirements: 4.1, 9.3_

  - [x] 7.5 Create draft editor
    - Implement Monaco Editor or similar rich text editor
    - Show generated draft with formatting
    - Add inline citation links (clickable)
    - Implement edit functionality
    - Add formatting toolbar (bold, italic, headings)
    - Show character/word count
    - Add auto-save functionality
    - _Requirements: 4.3, 9.3_

  - [x] 7.6 Create citation management panel
    - Display all citations used in draft
    - Show citation details on hover
    - Add "Verify citation" button
    - Implement citation editing
    - Add new citation functionality
    - Show citation format options
    - _Requirements: 4.3, 9.3_

  - [x] 7.7 Implement draft save and export
    - Add save button with version history
    - Implement draft versioning
    - Add export options (PDF, DOCX)
    - Show download progress
    - Add print preview functionality
    - _Requirements: 4.5, 9.3_

- [ ] 8. Vernacular Translation Interface
  - [x] 8.1 Create language selector
    - Design language dropdown with flags
    - Show supported languages (Hindi, Marathi, Tamil, Telugu, Bengali, Gujarati)
    - Add source and target language selection
    - Implement language swap button
    - Show bidirectional translation indicator
    - _Requirements: 5.1, 5.4, 9.3_


  - [x] 8.2 Create document/text input interface
    - Add option to select existing document or paste text
    - Implement document selector dropdown
    - Add text area for manual input
    - Show character count and limits
    - Add clear button
    - _Requirements: 5.1, 9.3_

  - [x] 8.3 Implement translation request interface
    - Add "Translate" button with loading state
    - Show translation progress for large documents
    - Display estimated time
    - Add cancel translation option
    - _Requirements: 5.1, 9.3_

  - [x] 8.4 Create side-by-side comparison view
    - Design split-pane layout
    - Show original text on left, translation on right
    - Implement synchronized scrolling
    - Add line number indicators
    - Highlight legal terms preserved from glossary
    - _Requirements: 5.3, 9.3_

  - [x] 8.5 Add translation confidence indicators
    - Show confidence score for each segment
    - Use color coding for confidence levels
    - Add warning icons for low-confidence translations
    - Implement hover tooltips with details
    - _Requirements: 9.3_

  - [x] 8.6 Implement copy and export functionality
    - Add copy button for translated text
    - Add export options (PDF, DOCX, TXT)
    - Implement side-by-side export
    - Show download progress
    - _Requirements: 9.3_

- [ ] 9. Common UI Components
  - [x] 9.1 Create reusable button components
    - Primary, secondary, danger, ghost variants
    - Loading state with spinner
    - Disabled state
    - Icon support
    - Size variants (small, medium, large)
    - _Requirements: 9.3_

  - [x] 9.2 Create form input components
    - Text input with validation
    - Text area with character count
    - Select dropdown
    - Checkbox and radio buttons
    - Date picker
    - File input
    - _Requirements: 9.3_

  - [x] 9.3 Create modal/dialog components
    - Confirmation dialog
    - Alert dialog
    - Form modal
    - Full-screen modal
    - Drawer/side panel
    - _Requirements: 9.3_

  - [x] 9.4 Create loading and progress components
    - Spinner/loader
    - Progress bar
    - Skeleton loaders
    - Loading overlay
    - _Requirements: 9.3_

  - [x] 9.5 Create notification/toast components
    - Success toast
    - Error toast
    - Warning toast
    - Info toast
    - Toast queue management
    - _Requirements: 9.5_

  - [x] 9.6 Create card and panel components
    - Basic card
    - Card with header and footer
    - Collapsible panel
    - Tabbed panel
    - _Requirements: 9.3_

  - [x] 9.7 Create table components
    - Data table with sorting
    - Pagination controls
    - Row selection
    - Column filtering
    - Responsive table
    - _Requirements: 9.3_

- [/] 10. Accessibility and Help Features
  - [x] 10.1 Implement keyboard navigation
    - Add keyboard shortcuts for common actions
    - Implement focus management
    - Add skip navigation links
    - Ensure tab order is logical
    - Add keyboard shortcut help modal
    - _Requirements: 9.4_

  - [x] 10.2 Add ARIA labels and roles
    - Add aria-label to all interactive elements
    - Implement proper heading hierarchy
    - Add role attributes where needed
    - Add aria-live regions for dynamic content
    - _Requirements: 9.4_

  - [x] 10.3 Create contextual help tooltips
    - Add help icons next to complex features
    - Implement hover tooltips with explanations
    - Add click-to-expand detailed help
    - Create help text for form fields
    - _Requirements: 9.4_

  - [x] 10.4 Create help documentation
    - Design help center page
    - Add getting started guide
    - Create feature-specific tutorials
    - Add FAQ section
    - Implement search in help docs
    - _Requirements: 9.4_

  - [x] 10.5 Implement error messages with remediation
    - Create user-friendly error messages
    - Add suggested actions for errors
    - Implement error boundary components
    - Add "Try again" functionality
    - Show contact support option for critical errors
    - _Requirements: 9.5_

- [/] 11. Performance Optimization
  - [x] 11.1 Implement code splitting
    - Use React.lazy for route-based splitting
    - Add Suspense boundaries with loading fallbacks
    - Split large components
    - Lazy load heavy libraries
    - _Requirements: 9.1_

  - [x] 11.2 Optimize images and assets
    - Compress images
    - Use WebP format where supported
    - Implement lazy loading for images
    - Add responsive images
    - _Requirements: 9.1_

  - [x] 11.3 Implement caching strategies
    - Configure React Query cache
    - Add service worker for offline support
    - Implement localStorage for user preferences
    - Cache API responses appropriately
    - _Requirements: 9.1_

  - [ ] 11.4 Add performance monitoring
    - Implement Web Vitals tracking
    - Add performance marks for key interactions
    - Monitor bundle size
    - Track render performance
    - _Requirements: 9.1_

- [/] 12. Testing
  - [x] 12.1 Set up testing infrastructure
    - Configure Vitest
    - Set up React Testing Library
    - Configure MSW for test mocks
    - Add test utilities and helpers
    - _Requirements: 9.1_

  - [x] 12.2 Write unit tests for components
    - Test all common components
    - Test form validation logic
    - Test utility functions
    - Test custom hooks
    - Target 80% code coverage
    - _Requirements: 9.1_

  - [x] 12.3 Write integration tests
    - Test authentication flow
    - Test document upload flow
    - Test analysis workflow
    - Test research workflow
    - Test draft generation workflow
    - _Requirements: 9.1_

  - [x] 12.4 Write accessibility tests
    - Test keyboard navigation
    - Test screen reader compatibility
    - Test color contrast
    - Test focus management
    - _Requirements: 9.4_

- [ ] 13. Build and Deployment
  - [ ] 13.1 Configure production build
    - Optimize Vite build configuration
    - Configure environment variables
    - Set up build scripts
    - Add build size analysis
    - _Requirements: 9.1_

  - [ ] 13.2 Prepare for S3 + CloudFront deployment
    - Create build output for S3
    - Configure routing for SPA
    - Add cache headers
    - Create deployment scripts
    - _Requirements: 9.1_

  - [ ] 13.3 Set up CI/CD pipeline
    - Create GitHub Actions workflow
    - Add build and test steps
    - Add deployment step
    - Configure environment-specific deployments
    - _Requirements: 9.1_

  - [ ] 13.4 Configure custom domain
    - Set up Route 53 DNS (placeholder for backend team)
    - Configure SSL certificate (placeholder for backend team)
    - Update API endpoints for production
    - _Requirements: 9.1_

## Mock Data Examples

### Mock User
```typescript
{
  userId: "user-123",
  email: "lawyer@example.com",
  name: "Rajesh Kumar",
  role: "lawyer",
  organization: "Kumar & Associates",
  barCouncilId: "BAR-2020-12345",
  subscriptionTier: "professional",
  documentsUploaded: 45,
  queriesExecuted: 128,
  draftsGenerated: 23
}
```

### Mock Document
```typescript
{
  documentId: "doc-456",
  fileName: "witness_statement_001.pdf",
  fileType: "pdf",
  uploadedAt: "2024-01-15T10:30:00Z",
  status: "completed",
  pageCount: 12,
  wordCount: 3450,
  documentType: "witness_statement"
}
```

### Mock Contradiction Report
```typescript
{
  reportId: "report-789",
  documentIds: ["doc-456", "doc-457"],
  contradictions: [
    {
      contradictionId: "contra-001",
      severity: "critical",
      description: "Witness states incident occurred at 10 PM, but police report indicates 8 PM",
      evidence: [
        {
          documentId: "doc-456",
          pageNumber: 3,
          text: "The incident occurred around 10 PM...",
          lineNumbers: [15, 16]
        },
        {
          documentId: "doc-457",
          pageNumber: 1,
          text: "Time of incident: 20:00 hours (8 PM)",
          lineNumbers: [8]
        }
      ],
      confidence: 0.95
    }
  ],
  generatedAt: "2024-01-15T11:00:00Z"
}
```

## Notes

- All tasks are frontend-focused and can be completed without backend dependencies
- Use MSW or a simple Express server to mock all API endpoints
- Follow Material Design or your chosen design system consistently
- Ensure all components are responsive (mobile, tablet, desktop)
- Implement proper error boundaries and loading states
- Add comprehensive TypeScript types for all data structures
- Follow React best practices (hooks, composition, etc.)
- Ensure accessibility compliance (WCAG 2.1 AA)
- Write tests as you build components
- Document complex components with JSDoc comments
- Use semantic HTML elements
- Optimize for performance from the start

## Handoff to Backend Team

When the backend is ready, the frontend team will need to:
1. Replace MSW mocks with real API endpoints
2. Update environment variables with production API URLs
3. Test integration with real AWS Cognito
4. Verify file upload to S3 with presigned URLs
5. Test real-time processing status updates
6. Validate error handling with real API errors
7. Performance test with real data volumes
