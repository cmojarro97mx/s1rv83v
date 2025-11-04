# Design Guidelines: Survey Management Dashboard

## Design Approach
**Reference-Based Approach**: Drawing inspiration from Google Forms and Typeform's clean, intuitive interfaces with emphasis on usability and data visualization. The design prioritizes efficiency for survey creators while maintaining approachability for survey respondents.

## Color System
- **Primary**: #1A73E8 (Google blue) - CTA buttons, active states, links
- **Secondary**: #34A853 (success green) - success messages, positive actions, survey status
- **Accent**: #EA4335 (red) - delete actions, warnings, required field indicators
- **Background**: #F8F9FA (light grey) - page backgrounds
- **Cards**: #FFFFFF (white) - elevated surfaces, modals
- **Text Primary**: #202124 (dark grey) - headings, body text
- **Text Secondary**: #5F6368 - descriptions, metadata
- **Borders**: #DADCE0 - dividers, card borders

## Typography
**Font Stack**: Google Sans (primary), Inter (fallback), Roboto (system fallback), -apple-system, sans-serif

**Hierarchy**:
- Page Titles: 32px/bold (text-3xl font-bold)
- Section Headers: 24px/semibold (text-2xl font-semibold)
- Card Titles: 18px/medium (text-lg font-medium)
- Body Text: 14px/regular (text-sm)
- Captions/Meta: 12px/regular (text-xs text-gray-600)
- Buttons: 14px/medium (text-sm font-medium)

## Layout System
**Spacing Units**: Utilize Tailwind units of 2, 4, 6, and 8 (p-2, p-4, m-6, gap-8) for consistent rhythm.

**Grid Structure**:
- Dashboard: Fixed sidebar (280px) + fluid content area with max-w-7xl container
- Survey Builder: Single column max-w-4xl centered for optimal form building
- Results Grid: 3-column grid (lg:grid-cols-3 md:grid-cols-2) for survey cards
- Public Survey: Single column max-w-2xl centered for focused response experience

**Component Spacing**:
- Section Padding: py-6 to py-8
- Card Internal Padding: p-6
- Form Field Spacing: gap-4
- Button Groups: gap-3

## Component Library

### Sidebar Navigation
Left-aligned fixed sidebar with logo at top, main navigation items with icons, user profile at bottom. Active state uses primary blue background with white text. Navigation items include: Dashboard, My Surveys, Analytics, Contacts, Settings.

### Dashboard Cards
White elevated cards with 8px border radius, subtle shadow (shadow-sm), 6px padding. Each survey card displays: survey title (bold), creation date, response count badge (green), status indicator, and action menu (3-dot icon).

### Survey Builder Interface
Drag-and-drop question blocks with grab handles on left, question type selector dropdown on right. Each question block is a white card with hover state (shadow-md). Question types displayed with recognizable icons. Real-time preview panel on right side (hidden on mobile).

### Form Elements
- Input Fields: White background, 1px border (#DADCE0), 8px radius, 12px padding, blue focus ring
- Dropdowns: Chevron icon on right, same styling as inputs
- Checkboxes/Radio: Custom styled with primary blue checked state
- Buttons: Primary (blue bg, white text), Secondary (white bg, blue text, blue border), Destructive (red bg, white text)
- All buttons: 8px radius, 12px vertical padding, 20px horizontal padding, medium font weight

### Data Visualization
Chart.js graphs with primary blue as main color, secondary green for positive metrics. Use pie charts for multiple choice breakdowns, bar charts for numerical comparisons. Include data labels and responsive tooltips. Minimum chart height: 300px.

### Public Survey Page
Clean, distraction-free interface with centered form (max-w-2xl). Survey title at top (32px/bold), progress indicator below, questions stacked vertically with generous spacing (gap-6). WhatsApp contact capture section at end with optional badge, formatted phone input with country code selector.

### Results Dashboard
Tabbed interface (All Surveys, By Category, Contacts). Summary cards at top showing total surveys, total responses, active surveys. Individual survey results display response timeline graph, question-by-question breakdown, contact list table with export button.

### Public Results Page
Hero section with aggregate statistics (total surveys, total responses) in stat cards. Below, masonry grid of survey result cards showing survey title, response count, and preview of top responses. Each card links to detailed public results view.

## Interaction Patterns
- Drag-and-drop: Visual feedback with semi-transparent ghost element
- Loading states: Skeleton screens for cards, spinner for button actions
- Hover states: Subtle lift (translateY(-2px)) + increased shadow for cards
- Empty states: Centered illustration + descriptive text + primary CTA
- Success confirmations: Toast notifications sliding from top-right (green background)
- Delete confirmations: Modal dialog with red destructive button

## Images
No hero images required. This is a utility-focused dashboard application where function takes priority. Use iconography throughout:
- Survey type illustrations in empty states
- Chart icons in results sections
- User avatars in sidebar (generated or placeholder)

## Mobile Responsiveness
- Sidebar collapses to hamburger menu on <768px
- Survey builder switches to single column stacked layout
- Data tables convert to card layout on mobile
- Charts maintain aspect ratio, stack vertically if multiple
- Touch-friendly button sizing (minimum 44px height)

## Accessibility
- ARIA labels for all interactive elements
- Keyboard navigation support throughout
- Focus indicators visible on all interactive elements
- Color contrast ratios meet WCAG AA standards
- Form validation messages clearly associated with fields
- Screen reader announcements for dynamic content updates