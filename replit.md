# EarnHub - X-to-Earn Ecosystem Platform

## Overview

EarnHub is a **fully functional demo** of a Solana-based X-to-Earn platform where users earn cryptocurrency tokens by completing reviews, surveys, and tasks. The platform is **immediately testable** without blockchain deployment through a simulated wallet system and in-memory backend.

**Current Status**: ✅ **FULLY FUNCTIONAL** - All features working end-to-end with simulated backend

## Quick Start

1. Click "Connect Wallet" on the hero section
2. Your account is automatically created and you're redirected to the dashboard
3. Browse quests → Select a quest → Submit your work
4. As admin (all users in demo), validate submissions in the Admin panel
5. Claim rewards and watch your earnings grow!

## System Architecture

### Demo Mode vs. Production Mode

**DEMO MODE** (Current): 
- ⚠️ All connected wallets have admin/validator access for testing
- Simulated wallet (no real blockchain needed)
- In-memory storage (data resets on server restart)
- Perfect for immediate testing and development

**Production Mode** (Future):
- Set `DEMO_MODE = false` in `client/src/contexts/WalletContext.tsx`
- Implement role-based access control (whitelist or backend roles)
- Connect to real Solana blockchain
- Use persistent PostgreSQL database

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript
- Wouter for routing
- TanStack Query v5 for state management
- Tailwind CSS + shadcn/ui components
- Simulated wallet context (ready to swap with Solana wallet adapters)

**Pages:**
- `/` - Landing page with hero and features
- `/dashboard` - User stats, activities, unclaimed rewards
- `/quests` - Browse available earning opportunities
- `/quest/:id` - Quest details and submission form
- `/admin` - Quest management and validation interface

**Key Components:**
- `WalletContext`: Manages wallet connection and initialization
- `WalletButton`: Auto-initializes user accounts on connect
- `Dashboard`: Shows earnings, reputation, activities, and claim UI
- `Admin`: Quest creation, activity validation, validator management

### Backend Architecture

**Technology Stack:**
- Express.js with TypeScript
- In-memory storage via `MemStorage` class
- Zod schema validation
- Full REST API

**Storage Interface (`server/storage.ts`):**
- Users: Create, read, update with reputation tracking
- Quests: CRUD operations with active/inactive toggle
- Activities: Submission, validation, reward claiming
- Validators: Whitelist management
- Automatic reputation multiplier calculation

**API Endpoints:**
```
User Management:
  POST /api/user - Create account
  GET /api/user/:walletAddress - Get user details

Quest Management:
  GET /api/quests - List quests (optional ?activeOnly=true)
  GET /api/quest/:id - Get quest details
  POST /api/quest - Create quest (admin)
  PATCH /api/quest/:id/toggle - Activate/deactivate

Activity Management:
  POST /api/activity - Submit work
  PATCH /api/activity/:id/validate - Validate submission
  POST /api/activity/:id/claim - Claim reward
  GET /api/activities/user/:userId - User's activities
  GET /api/activities/pending - Pending validations (admin)

Validator Management:
  GET /api/validators - List validators
  POST /api/validator - Add validator (admin)
```

### Data Models (`shared/schema.ts`)

**UserAccount:**
- `walletAddress`: Unique identifier
- `reputationScore`: Total validated activities
- `multiplier`: Reward multiplier (1.0x - 2.5x)
- `totalEarned`: Cumulative earnings
- `totalActivities`: Activity count
- `qualityAverage`: Average quality score

**Quest:**
- `category`: review | survey | task | data | location
- `rewardAmount`: Base reward in EARN tokens
- `difficulty`: 1-10 scale
- `requirements`: Array of requirements
- `isActive`: Availability status

**Activity:**
- `status`: pending | validating | verified | rejected
- `qualityScore`: 0-100 score from validator
- `rewardClaimed`: Whether reward has been claimed
- `proofData`: Submission evidence

**Validator:**
- `walletAddress`: Validator identifier
- `totalValidations`: Count of validated activities

### Reputation & Rewards System

**Quality Score → Multiplier:**
- 90-100: 2.0x-2.5x multiplier
- 80-89: 1.5x-2.0x multiplier
- 70-79: 1.2x-1.5x multiplier
- Below 70: 1.0x-1.2x multiplier

**Reward Calculation:**
```
Final Reward = Base Reward × User Multiplier
Example: 100 EARN quest × 1.5x multiplier = 150 EARN
```

**Reputation Updates:**
- Each validated activity increases reputation score
- Quality average affects multiplier
- Higher multipliers = higher rewards

## Cache Management Strategy

**Critical Implementation Detail:**

After admin validates an activity, we use **predicate-based cache invalidation** to refresh all activity queries:

```typescript
queryClient.invalidateQueries({ 
  predicate: (query) => {
    const key = query.queryKey[0];
    return key === "/api/activities/user" || 
           key === "/api/activities/pending" || 
           key === "/api/activities";
  }
});
```

This ensures:
- Dashboard automatically refetches user activities
- Admin panel updates pending list
- Unclaimed rewards appear without manual refresh

## Complete User Flow

1. **Connect Wallet**
   - Click "Connect Wallet" → generates WALLET_XXXXXXX
   - POST /api/user creates account
   - Redirects to /dashboard

2. **Submit Quest**
   - Browse /quests → select quest
   - Fill proof textarea → click Submit
   - POST /api/activity creates submission (status: pending)
   - Redirects to /dashboard

3. **Validate (Admin)**
   - Navigate to /admin → Validation tab
   - Enter quality score (0-100) → click Approve
   - PATCH /api/activity/:id/validate
   - Cache invalidation triggers across all queries

4. **Claim Reward**
   - Dashboard shows "Unclaimed Rewards" section
   - Click Claim button
   - POST /api/activity/:id/claim
   - totalEarned increases by (reward × multiplier)

## Testing

**End-to-End Test Coverage:**
✅ Wallet connection and account creation
✅ Quest browsing and submission
✅ Admin validation with quality scoring
✅ Reward claiming and balance updates
✅ Cache invalidation and automatic UI updates
✅ Reputation multiplier calculations

**Test Command:**
Tests are automated via Playwright using the `run_test` tool.

## Known Limitations (Demo Mode)

1. **Security**: All users have admin access (set DEMO_MODE = false for production)
2. **Persistence**: Data resets on server restart (in-memory storage)
3. **Blockchain**: No real Solana connection (simulated wallet)
4. **Scalability**: Single-server architecture (no distributed system)

## Migration Path to Production

1. **Wallet Integration**: Replace WalletContext with Solana wallet adapters
2. **Database**: Switch from MemStorage to PostgreSQL (Drizzle ORM ready)
3. **Role System**: Implement proper admin/validator whitelists
4. **Blockchain**: Deploy Anchor smart contract (see `programs/x-to-earn/`)
5. **Authentication**: Add proper session management
6. **Security**: Environment-based DEMO_MODE toggling

## Environment Variables

```bash
# Development (current)
NODE_ENV=development

# Future Production
DATABASE_URL=postgresql://...
SESSION_SECRET=your-secret-key
VITE_SOLANA_NETWORK=devnet
VITE_PROGRAM_ID=your-program-id
```

## File Structure

```
client/src/
  ├── pages/          # Route pages (Landing, Dashboard, Quests, Admin)
  ├── components/     # UI components
  ├── contexts/       # WalletContext with DEMO_MODE toggle
  └── lib/            # Query client with apiRequest helper

server/
  ├── index.ts        # Express server entry
  ├── routes.ts       # API endpoints
  └── storage.ts      # IStorage interface + MemStorage implementation

shared/
  └── schema.ts       # Shared TypeScript types and Zod schemas

programs/x-to-earn/
  └── src/lib.rs      # Solana Anchor smart contract (for production)
```

## Recent Changes

### October 27, 2025

**Major Implementation**: Complete working demo with end-to-end testing
- ✅ Fixed apiRequest parameter order (method, url, data)
- ✅ Fixed wallet initialization race condition (useEffect-based)
- ✅ Fixed cache invalidation (predicate-based query matching)
- ✅ Fixed admin access (DEMO_MODE toggle system)
- ✅ Removed nested anchor tags in navigation
- ✅ All end-to-end tests passing (28 steps, 2 successful runs)

**Architecture Decisions:**
- Prioritized immediate functionality over blockchain integration
- Simulated backend allows testing without Solana deployment
- Cache management optimized for React Query v5
- Clear separation between demo and production modes

## User Preferences

- Preferred communication style: Simple, everyday language
- Focus on immediate functionality and testability
- Clear documentation and code comments
