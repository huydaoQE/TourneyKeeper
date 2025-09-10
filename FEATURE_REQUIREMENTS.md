# Tournament Management Platform - Feature Requirements Document

Complete feature specifications for testing and validation

---

## 1. USER MANAGEMENT & AUTHENTICATION

### 1.1 User Registration & Login
- **Email validation:** Unique, valid format required
- **Password requirements:** Minimum 6 characters
- **Optional fields:** firstName, lastName, profileImageUrl
- **Default role assignment:** "organizer"
- **Session management:** PostgreSQL store with secure configuration
- **Security:** CSRF protection enabled

### 1.2 User Roles & Permissions
- **Visitor:** Browse tournaments, view public pages
- **Participant:** Register for tournaments, view own matches
- **Organizer:** Create and manage tournaments, access console
- **Admin:** Full system access

### 1.3 Authentication Security
- Password hashing (bcrypt implementation)
- Session token management
- Secure cookie configuration
- CSRF protection enabled

---

## 2. TOURNAMENT CREATION WIZARD (8-Step Process)

### Step 1: General Information
**Required Fields:**
- Tournament Name (non-empty string)
- Tournament Format (PLAYOFF/GROUP/SWISS)

**Optional Fields:**
- Slogan, Description, Location
- Expected Participants (integer)
- Start Date, Registration Start/End Dates
- Timezone (default: UTC)
- Visibility (PUBLIC/UNLISTED)
- Registration Mode (OPEN/INVITE_CODE)

### Step 2: Choose Discipline
**Sport Categories:** Football, Basketball, Volleyball, Rugby, Cricket
**Esport Categories:** FIFA, Rocket League, Counter-Strike 2, Valorant, Overwatch 2, Dota 2, League of Legends
**Validation:** Must select exactly one discipline

### Step 3: Tournament Format
**Format Types:**
- **PLAYOFF:** Single/double elimination bracket (8-64 teams recommended)
- **GROUP:** Round-robin groups + knockout stages (6+ teams recommended)  
- **SWISS:** Similar records pairing system (4+ teams required)

**Format-Specific Settings:**
- **Best Of:** 1, 3, 5, or 7 (all formats)
- **Third Place Match:** Boolean (PLAYOFF only)
- **Teams per Group:** 3-8 teams (GROUP only)
- **Teams Advancing per Group:** 1+ teams (GROUP only)
- **Number of Rounds:** 3-15 rounds (SWISS only)

**Sport-Specific Settings:**
- **Play Style options by discipline:**
  - Football: 5v5, 7v7, 11v11
  - Basketball: 3v3, 5v5
  - Volleyball: 6v6, 4v4
  - FIFA: 1v1, 2v2
  - Rocket League: 1v1, 2v2, 3v3
  - Counter-Strike 2: 5v5, 3v3
  - Valorant: 5v5
- **Round Trip:** Boolean (home/away matches)
- **Game Duration:** 1-180 minutes
- **Overtime Enabled:** Boolean

### Step 4: Additional Setup
- Tournament-specific configurations
- Advanced settings based on format selection

### Step 5: Add Participants
- Participant management interface
- Team assignment functionality
- Initial seeding (optional)

### Step 6: Review Settings
- Complete tournament configuration review
- Validation checks for all settings
- Modification capabilities

### Step 7: Branding & Sponsors
**Tournament Branding:**
- Primary Color (default: #0ea5e9)
- Logo URL, Banner URL (optional)
- Tournament Image URL (upload or URL input)
- Custom CSS (optional)

**Sponsor Management:**
- **Sponsor Tiers:** Title, Gold, Silver, Bronze, Partner
- **Sponsor Information:** Name, Logo URL, Website URL
- Multiple sponsors per tournament support

### Step 8: Launch Tournament
- Final publication settings
- Tournament status change to OPEN_REGISTRATION

---

## 3. TOURNAMENT FORMAT IMPLEMENTATIONS

### 3.1 Playoff Format
**Bracket Generation:**
- Automatic bracket sizing (next power of 2)
- Bye handling for non-power-of-2 participant counts
- Seeded participant placement
- Third place match option

**Match Structure:**
- Single elimination by default
- Configurable Best Of series (1, 3, 5, 7)
- Round progression: First Round → Semifinals → Final
- Automatic advancement for byes

### 3.2 Group Format
**Group Creation:**
- Snake seeding distribution
- Configurable group size (3-8 teams)
- Automatic group naming (Group A, B, C, etc.)
- Round-robin match generation within groups
- **Number of groups calculated:** ceil(participants / groupSize)

**Standings System:**
- Points configuration: Win (3), Draw (1), Loss (0)
- Group standings calculation
- Advancement to playoff stage (configurable)

### 3.3 Swiss Format
**Pairing System:**
- Score-based pairing after round 1
- Random pairing for first round
- Bye handling for odd participant counts
- Buchholz scoring support

**Round Management:**
- Configurable number of rounds (3-15)
- Progressive match generation
- Standing updates after each round

---

## 4. TOURNAMENT MANAGEMENT CONSOLE

### 4.1 Quick Stats Dashboard
**For all tournaments:**
- Participants count
- Completed matches count
- Scheduled matches count
- Progress percentage

**For GROUP format tournaments:**
- **Groups count** (calculated as: ceil(participants / teamsPerGroup))

### 4.2 Console Tabs

**Setup Tab:**
- Tournament configuration overview
- Status management (DRAFT/OPEN_REGISTRATION/SEEDING/LIVE/COMPLETED/ARCHIVED)
- Publication controls

**Participants Tab:**
- Add/remove participants
- Approval workflow
- Team assignment and management
- Logo uploads and contact information

**Seeding Tab:**
- Drag-and-drop participant reordering
- Individual seed assignment
- Seed validation (no duplicates)
- Automatic seeding (random/balanced)
- **Validation:** Minimum 2 approved participants, format-specific minimums

**Schedule Tab:**
- Match scheduling interface
- Venue assignment
- Time conflict resolution

**Matches Tab:**
- Match status tracking: PENDING → SCHEDULED → LIVE → REPORTED → VERIFIED → FINAL
- Score entry and editing
- Real-time score updates
- Event tracking and result submission

**Content Tab:**
- Landing page management
- Tournament description editing
- Media gallery and sponsor showcase

**Analytics Tab:**
- Tournament statistics
- Participant engagement metrics
- Performance analytics

---

## 5. PUBLIC TOURNAMENT FEATURES

### 5.1 Browse Tournaments Page
**Search & Filter:**
- Text search (name, description)
- Discipline filtering (by sport/esport categories)
- Format filtering (PLAYOFF/GROUP/SWISS)
- Status filtering (DRAFT/OPEN/LIVE/COMPLETED)

**Tournament Categories:**
- Upcoming tournaments (DRAFT/OPEN_REGISTRATION)
- Ongoing tournaments (LIVE)
- Past tournaments (COMPLETED)

**Tournament Cards Display:**
- Tournament image with fallback
- Name and slogan
- Status badge with color coding
- Participant count, start date, format type

### 5.2 Tournament Detail Page
**Information Tabs:**
- **Overview:** Description, recent matches, tournament details
- **Bracket:** Interactive bracket viewer (format-specific)
- **Teams:** Participant list with team information
- **Schedule:** Match schedule and venue information
- **Rules:** Tournament rules and format details

### 5.3 Bracket Visualization
**Playoff Brackets:** Tournament bracket tree, match status indicators, team progression
**Group Stage Display:** Group standings tables, match results, advancement indicators
**Swiss System Display:** Overall standings, round-by-round results, Buchholz scores

---

## 6. OBJECT STORAGE & MEDIA MANAGEMENT

### 6.1 Image Upload System
**Supported Uploads:** Tournament images, team logos, sponsor logos, user profile images
**Upload Methods:** Direct file upload, URL input, drag-and-drop interface
**Technical Implementation:** Presigned URL generation, direct-to-cloud uploads, ACL policy management

### 6.2 Image Serving
- Public object serving via `/public-objects/` endpoint
- Private object serving via `/objects/` endpoint
- Proper caching headers and error handling
- Fallback image support

---

## 7. API ENDPOINTS & DATA OPERATIONS

### 7.1 Authentication Endpoints
- `POST /api/register` - User registration
- `POST /api/login` - User login
- `POST /api/logout` - User logout
- `GET /api/user` - Get current user

### 7.2 Tournament Endpoints
- `GET /api/v1/tournaments` - List tournaments
- `GET /api/v1/tournaments/:id` - Get tournament details
- `POST /api/v1/tournaments` - Create tournament
- `PATCH /api/v1/tournaments/:id` - Update tournament
- `PUT /api/v1/tournaments/:id/image` - Update tournament image
- `POST /api/v1/tournaments/:id/publish` - Publish tournament

### 7.3 Participant Endpoints
- `GET /api/v1/tournaments/:id/participants` - List participants
- `POST /api/v1/tournaments/:id/participants` - Add participant
- `DELETE /api/v1/tournaments/:tournamentId/participants/:participantId` - Remove participant
- `PATCH /api/v1/participants/:id/seed` - Update participant seed

### 7.4 Bracket & Match Endpoints
- `GET /api/v1/tournaments/:id/bracket` - Get tournament bracket
- `POST /api/v1/tournaments/:id/bracket/generate` - Generate bracket
- `GET /api/v1/matches/:id` - Get match details
- `PATCH /api/v1/matches/:id` - Update match
- `POST /api/v1/matches/:id/score` - Submit match score

### 7.5 Utility Endpoints
- `GET /api/v1/disciplines` - List available disciplines
- `GET /api/v1/teams` - List teams
- `POST /api/v1/objects/upload` - Get upload URL
- `GET /public-objects/:filePath` - Serve public images
- `GET /objects/:objectPath` - Serve private images

---

## 8. DATABASE SCHEMA & VALIDATION

### 8.1 Core Entities
- **Users:** Authentication and profile information
- **Tournaments:** Main tournament configuration
- **Disciplines:** Sport/esport categories
- **Teams:** Participant team information
- **Participants:** Tournament participation records
- **Divisions:** Tournament divisions/groups
- **Matches:** Individual match records
- **Score Events:** Detailed match events
- **Sponsors:** Tournament sponsorship information
- **Landing Pages:** Tournament marketing pages
- **Invites:** Tournament invitation codes
- **Sessions:** User session management

### 8.2 Status Enums
- **Tournament Status:** DRAFT, OPEN_REGISTRATION, SEEDING, LIVE, COMPLETED, ARCHIVED
- **Match Status:** PENDING, SCHEDULED, LIVE, REPORTED, VERIFIED, FINAL, FORFEIT
- **Division Types:** GROUP, PLAYOFF, SWISS
- **Visibility:** PUBLIC, UNLISTED
- **Registration Mode:** OPEN, INVITE_CODE
- **Category:** SPORT, ESPORT

### 8.3 Validation Rules
- **Tournament Name:** Required, non-empty
- **Email:** Unique, valid format
- **Password:** Minimum 6 characters
- **Seeds:** No duplicates, positive integers
- **Group Size:** 3-8 teams
- **Swiss Rounds:** 3-15 rounds
- **Best Of:** 1, 3, 5, or 7
- **Teams per Group:** 3-8 teams
- **Advance Count:** 1+ teams
- **Game Duration:** 1-180 minutes

---

## 9. REAL-TIME FEATURES & UPDATES

### 9.1 Live Tournament Updates
- Real-time match status changes
- Score updates during live matches
- Bracket progression updates
- Participant status changes

### 9.2 Caching & Performance
- TanStack Query for client-side caching
- Optimistic UI updates
- Server-side response caching
- Database query optimization

---

## 10. SECURITY & ACCESS CONTROL

### 10.1 Authentication Security
- Password hashing (bcrypt)
- Session token management
- CSRF protection
- Secure cookie configuration

### 10.2 Authorization Rules
- Tournament owners can manage their tournaments
- Participants can view their matches
- Public tournaments are browsable by all
- Private objects require authentication

### 10.3 Data Validation
- Input sanitization
- Zod schema validation
- SQL injection prevention
- File upload security

---

## 11. ERROR HANDLING & EDGE CASES

### 11.1 Tournament Creation Edge Cases
- Insufficient participants for format
- Invalid seeding configurations
- Duplicate participant entries
- Missing required fields

### 11.2 Bracket Generation Edge Cases
- Odd number of participants (bye handling)
- Non-power-of-2 bracket sizes
- Empty groups in group format
- Insufficient rounds in Swiss format

### 11.3 Match Management Edge Cases
- Simultaneous score updates
- Invalid score formats
- Match rescheduling conflicts
- Participant withdrawals

### 11.4 File Upload Edge Cases
- Large file handling
- Invalid file formats
- Network interruptions during upload
- Storage quota limits

---

## 12. USER INTERFACE REQUIREMENTS

### 12.1 Design System
- Glass morphism design theme
- Responsive layout (mobile-first)
- Dark/light theme support
- Accessibility compliance (WCAG 2.1)

### 12.2 Navigation
- Primary navigation with active states
- Breadcrumb navigation
- Mobile hamburger menu
- Quick action buttons

### 12.3 Form Handling
- Real-time validation
- Error message display
- Loading states
- Progress indicators

### 12.4 Data Tables
- Sortable columns
- Pagination support
- Search functionality
- Export capabilities

---

## 13. PERFORMANCE REQUIREMENTS

### 13.1 Page Load Times
- Initial page load: < 3 seconds
- Navigation between pages: < 1 second
- Tournament bracket rendering: < 2 seconds
- Image loading: Progressive loading with placeholders

### 13.2 Database Performance
- Query response time: < 500ms
- Concurrent user support: 100+ users
- Database connection pooling
- Index optimization for common queries

### 13.3 File Upload Performance
- Upload progress tracking
- Chunked upload for large files
- Background upload processing
- Upload resumption support

---

## 14. BROWSER & DEVICE COMPATIBILITY

### 14.1 Browser Support
- Chrome 90+, Firefox 88+, Safari 14+, Edge 90+

### 14.2 Device Support
- Desktop: 1024px+ screens
- Tablet: 768px-1023px screens
- Mobile: 320px-767px screens
- Touch device optimization

---

## 15. TESTING REQUIREMENTS

### 15.1 Unit Testing
- Component testing (React Testing Library)
- API endpoint testing
- Utility function testing
- Validation schema testing

### 15.2 Integration Testing
- Tournament creation workflow
- Authentication flow
- Bracket generation
- File upload process

### 15.3 End-to-End Testing
- Complete user journeys
- Cross-browser testing
- Mobile device testing
- Performance testing

### 15.4 Accessibility Testing
- Screen reader compatibility
- Keyboard navigation
- Color contrast validation
- Focus management

---

## 16. DEPLOYMENT & INFRASTRUCTURE

### 16.1 Environment Requirements
- Node.js 18+ runtime
- PostgreSQL database
- Object storage (Google Cloud Storage)
- CDN for static assets

### 16.2 Configuration Management
- Environment variables
- Database migrations
- Asset optimization
- Cache configuration

### 16.3 Monitoring & Logging
- Application performance monitoring
- Error tracking and reporting
- User activity analytics
- System health checks

---

## TESTING CHECKLIST

### ✅ Core User Flows
- [ ] User registration and login
- [ ] Tournament creation (all 8 steps)
- [ ] Participant management
- [ ] Bracket generation for all formats
- [ ] Match scheduling and score entry
- [ ] File uploads (tournament images)
- [ ] Tournament browsing and discovery

### ✅ Format-Specific Testing
- [ ] Playoff bracket generation and progression
- [ ] Group stage creation with correct group count calculation
- [ ] Swiss system pairing and standings
- [ ] Format-specific settings validation

### ✅ Edge Case Testing
- [ ] Non-power-of-2 participants in playoff
- [ ] Odd number of participants in Swiss
- [ ] Minimum participant requirements
- [ ] Maximum validation limits
- [ ] File upload failures and network issues

### ✅ Security Testing
- [ ] Authentication bypass attempts
- [ ] Authorization checks for tournament ownership
- [ ] Input validation and SQL injection prevention
- [ ] File upload security (malicious files)

### ✅ Performance Testing
- [ ] Large tournament handling (100+ participants)
- [ ] Multiple concurrent users
- [ ] Image loading and optimization
- [ ] Database query performance

---

**Total Features:** 200+ individual requirements across 16 major categories  
**Last Updated:** December 2024  
**Platform:** Tournament Management Web Application