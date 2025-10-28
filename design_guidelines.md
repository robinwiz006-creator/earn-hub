# Design Guidelines: X-to-Earn Ecosystem Platform

## Design Approach

**Reference-Based Approach** drawing inspiration from:
- **Phantom Wallet** - Clean Web3 aesthetics and wallet integration patterns
- **Linear** - Modern dashboard typography and information density
- **Coinbase** - Trust-building visual language for crypto platforms
- **StepN** - Gamification and reward visualization
- **Stripe** - Professional clarity and user confidence

**Core Principles:**
1. Build trust through transparency and clear visual hierarchy
2. Make earning feel rewarding with celebratory micro-interactions
3. Balance information density with breathing room
4. Create a professional yet approachable Web3 experience

## Typography System

**Font Families:**
- Primary: Inter (via Google Fonts) - all UI elements, body text, data
- Accent: Space Grotesk (via Google Fonts) - headings, token amounts, rewards

**Hierarchy:**
- Hero Headlines: Space Grotesk, 48-64px, font-bold
- Section Headers: Space Grotesk, 32-40px, font-semibold
- Card Titles: Inter, 20-24px, font-semibold
- Body Text: Inter, 16px, font-normal
- Captions/Metadata: Inter, 14px, font-medium
- Token Amounts: Space Grotesk, 24-32px, font-bold (in dashboards)
- Small Labels: Inter, 12px, font-medium, uppercase, letter-spacing-wide

## Layout & Spacing System

**Tailwind Spacing Units:** Use 4, 6, 8, 12, 16, 24 as primary spacing values
- Component padding: p-6, p-8
- Section padding: py-16, py-24 (desktop), py-12 (mobile)
- Card gaps: gap-6, gap-8
- Element margins: mb-4, mb-6, mb-8

**Container Strategy:**
- Max width: max-w-7xl for main content areas
- Dashboard sections: max-w-6xl
- Cards and modules: Full width within containers
- Forms: max-w-2xl centered

**Grid Patterns:**
- Earning modules grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Activity feed: Single column max-w-4xl
- Dashboard stats: grid-cols-2 lg:grid-cols-4
- Task cards: grid-cols-1 lg:grid-cols-2

## Page Structure

### Landing Page (7 sections)

1. **Hero Section** (90vh)
   - Split layout: 50% headline/CTA, 50% hero graphic/animation
   - Headline with gradient text treatment
   - Two-button CTA group (Connect Wallet primary, Learn More secondary)
   - Floating stat badges showing total rewards distributed, active users
   - Background: Subtle gradient mesh or geometric pattern

2. **How It Works** (Full height)
   - Three-column grid showcasing earning mechanisms
   - Large icons (80px) above each module description
   - Review-to-Earn, Survey-to-Earn, Task-to-Earn preview cards
   - Each card shows sample reward amount and verification status

3. **Reputation System Explainer** (Full height)
   - Two-column layout: Visual diagram left, explanation right
   - Progressive disclosure showing beginner → verified → expert levels
   - Animated multiplier progression visualization
   - Trust indicators and anti-Sybil features highlighted

4. **Live Activity Feed** (Full height)
   - Real-time style activity stream (even if simulated)
   - User avatars, activity type, reward amount, verification status
   - Creates FOMO and demonstrates platform activity
   - Filter tabs for different earning types

5. **Tokenomics Overview** (Full height)
   - Dynamic reward curve visualization
   - Validator system explanation with staking mechanics
   - Transparent economic model presentation
   - Three-column breakdown: Users, Validators, Governance

6. **Social Proof** (Full height)
   - Two-column testimonial grid
   - Metrics dashboard: Total earned, activities completed, validators active
   - Integration logos: Solana, Phantom, potential partners
   - Trust badges for security audits

7. **CTA Section** (60vh)
   - Centered call-to-action
   - "Start Earning Today" large headline
   - Connect wallet button (prominent)
   - Secondary link to documentation
   - Background treatment with subtle animation

### Dashboard/App Interface

**Header Navigation:**
- Logo left, wallet connection status right
- Token balance prominently displayed with token icon
- User reputation score with level badge
- Navigation menu: Dashboard, Earn, Activity, Profile
- Height: h-16 with border-bottom

**Dashboard Layout (4-column grid on desktop):**

1. **Stats Overview Cards** (Grid top, 4 columns)
   - Total Earned (large token amount)
   - Pending Rewards
   - Reputation Score (with progress bar to next level)
   - Activities Completed
   - Each card: p-6, rounded-xl, with icon and trend indicator

2. **Earning Modules** (3-column grid)
   - Review-to-Earn card with active review count
   - Survey-to-Earn card with available surveys
   - Task-to-Earn card with open tasks
   - Each module shows: Available opportunities, Avg reward, Quick start button
   - Card design: p-8, hover lift effect, activity preview

3. **Active Activities Panel** (Full width below modules)
   - Table/list view of in-progress activities
   - Columns: Activity Type, Submitted, Status, Reward, Verification Progress
   - Status badges with verification states: Pending, Validating, Verified, Rejected
   - Progress indicators for multi-step validations

4. **Activity Feed Sidebar** (Right column, sticky)
   - Recent earnings stream
   - Compact card design showing: User, Activity, Reward, Time
   - Verification status indicators
   - Celebratory animation for verified rewards

## Component Library

### Cards
- Standard Card: rounded-xl, p-6, border, hover:shadow-lg transition
- Earning Module Card: rounded-2xl, p-8, prominent border, category icon (64px)
- Activity Card: rounded-lg, p-4, compact layout with status badge
- Stat Card: rounded-xl, p-6, large number display, trend arrow, icon (48px)

### Buttons
- Primary (Earn/Submit): px-6 py-3, rounded-lg, font-semibold, w-full on mobile
- Secondary: px-6 py-3, rounded-lg, border-2, font-semibold
- Wallet Connect: px-8 py-4, rounded-xl, font-bold, icon left, prominent placement
- Ghost/Text: px-4 py-2, rounded-md, hover:bg-subtle
- Icon Buttons: p-2, rounded-lg, square aspect ratio

### Badges & Status Indicators
- Reputation Level: rounded-full, px-4 py-1, font-semibold, with icon
- Verification Status: rounded-full, px-3 py-1, font-medium, text-xs
  - Pending: Amber treatment
  - Validating: Blue with pulse animation
  - Verified: Green with checkmark
  - Rejected: Red with X icon
- Reward Amount: Space Grotesk font, token symbol, prominent size

### Forms & Inputs
- Input Fields: rounded-lg, px-4 py-3, border-2, focus:border-accent
- Textareas: rounded-lg, p-4, min-h-32
- Star Rating: 5 stars, 32px size, interactive hover states
- Upload Area: Dashed border, rounded-xl, p-8, drag-and-drop zone
- All inputs: Consistent h-12 height for single-line fields

### Navigation
- Top Nav: Horizontal links, px-4 py-2, rounded-md, active state indicator
- Module Tabs: Border-bottom style, px-6 py-4, active underline
- Breadcrumbs: text-sm, separator arrows, clickable trail

### Data Visualization
- Progress Bars: h-2, rounded-full, smooth fill animation
- Reputation Progress: Circular progress with percentage, 120px diameter
- Reward Curves: Line chart showing dynamic reward calculation
- Activity Timeline: Vertical timeline with checkpoint nodes

### Modals & Overlays
- Modal Container: max-w-2xl, rounded-2xl, p-8
- Overlay Background: Backdrop blur effect
- Success Celebrations: Confetti animation on reward verification
- Wallet Connection Modal: Prominent wallet options grid

## Icons
**Library:** Heroicons (via CDN)
- Use outline style for navigation and secondary actions
- Use solid style for status indicators and primary CTAs
- Icon sizes: 20px (inline), 24px (buttons), 48px (features), 64px (module headers)

## Accessibility
- Consistent focus indicators: ring-2 ring-offset-2 on all interactive elements
- Skip to main content link
- ARIA labels for wallet status, token amounts, verification states
- Keyboard navigation for all earning modules
- High contrast ratios for all text (meet WCAG AA minimum)
- Alt text for all informational graphics

## Images

**Hero Section:**
Large hero image/illustration (right 50% of hero section) depicting:
- Modern Web3 dashboard mockup
- Or abstract 3D visualization of interconnected earning modules
- Or isometric illustration of users completing tasks with token rewards flowing
- Style: Clean, modern, slightly futuristic
- Treatment: Subtle glow effects, floating elements

**Module Preview Images:**
Each earning module card includes icon-style illustrations (64px):
- Review-to-Earn: Star rating icon with review document
- Survey-to-Earn: Clipboard with checkboxes
- Task-to-Earn: Task list with completion marks
- Use consistent illustration style across all modules

**No stock photography** - rely on iconography, illustrations, and UI mockups to maintain cohesive Web3 aesthetic