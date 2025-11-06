# Task Estimation - Self-Calibrating Time Tracker

> A self-calibrating task estimation system that learns from your actual behavior to make time planning self-correcting.

## The Problem

Most task management tools operate on user-declared reality:

- "How long will this take?" → User guesses
- "What's your available capacity?" → User guesses
- "How hard is this task?" → User guesses

But humans are terrible at this because of:

- **Planning fallacy** (we're optimistic)
- **Context switching costs** we don't account for
- **Confusion** between "work time" and "calendar time"
- **Energy curves** we don't track

## The Solution

This system learns from your history to provide:

### 1. Passive Learning from History

- Track actual time spent on completed tasks
- Build a personal model: "Your 'quick' tasks average 23 minutes, not 15"
- Auto-suggest estimates based on similar past tasks
- Show confidence intervals: "Similar tasks took 2.5-4 hours"

### 2. Smart Defaults Based on Task Type

Pre-populated estimates based on your patterns:

- "Email tasks: you average 12 minutes"
- "Code reviews: you average 35 minutes but estimate 20"
- "Writing tasks: highly variable, 1-3 hours"

### 3. Energy-Aware Scheduling

Track when tasks are completed:

- "You never complete deep work tasks after 3pm"
- "Morning meetings reduce your afternoon capacity by 40%"
- "You're 2x more optimistic about Friday capacity"

### 4. Real-Time Nudges

- "You've scheduled 8 hours of tasks tomorrow, but you've never completed more than 5.5 hours on a Wednesday. Trim?"
- "You're scheduling a 'quick' task. Your 'quick' tasks average 2.3x your estimate. Adjust?"

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **State Management**: Zustand
- **Local Storage**: IndexedDB (Dexie.js)
- **UI**: Tailwind CSS + shadcn/ui
- **Charts**: Recharts
- **Calendar Integration**: Google Calendar, Microsoft Outlook, Apple iCloud
- **Future Backend**: Python + FastAPI + PostgreSQL

## Features

### Current (MVP)

- ✅ Task management with CRUD operations
- ✅ Multiple pre-defined task types (Deep Work, Review, Meeting, Admin, Learning, Quick Task)
- ✅ IndexedDB local storage
- ✅ Basic statistical estimation engine
- 🚧 One-tap difficulty feedback at completion
- 🚧 Weekly calibration score
- 🚧 Multi-calendar sync (Google, Outlook, Apple)

### Coming Soon

- Pattern detection (time-of-day, day-of-week)
- Meeting impact analysis
- Confidence intervals on estimates
- Smart nudge system
- Advanced insights dashboard
- Export/import functionality

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm test
```

### Project Structure

```
task-estimation/
├── src/
│   ├── components/        # React components
│   │   ├── planning/      # Task creation, weekly planner
│   │   ├── execution/     # Task list, timers, completion
│   │   ├── learning/      # Insights, calibration dashboard
│   │   └── shared/        # Shared UI components
│   ├── data/              # Data layer
│   │   ├── storage/       # IndexedDB (Dexie)
│   │   ├── models/        # Data models
│   │   └── repositories/  # Data access layer
│   ├── engine/            # Estimation algorithms
│   │   ├── statistical/   # Statistical models
│   │   ├── predictors/    # Duration/capacity predictors
│   │   └── learning/      # Pattern extraction
│   ├── collectors/        # Data input sources
│   │   ├── manual/        # Manual task entry
│   │   └── calendar/      # Calendar sync
│   ├── feedback/          # Learning loop
│   ├── hooks/             # React hooks
│   ├── types/             # TypeScript types
│   └── utils/             # Helpers
└── docs/                  # Documentation
```

## Key Concepts

### Task Types

Pre-defined task types with learned patterns:

- **Deep Work**: Coding, writing, design (90-180 min blocks)
- **Review**: Code review, doc review (20-45 min)
- **Meeting**: Sync/async meetings (energy drain varies)
- **Admin**: Email, Slack, planning (10-30 min)
- **Learning**: Reading, courses (30-90 min)
- **Quick Task**: < 15 min tasks (5-15 min)
- **Custom**: User-defined with learned patterns

### Feedback Loop

```
User Input → Task Scheduled → System Prediction (with confidence)
     ↓
Task Executed → Actual Duration → One-Tap Difficulty Rating
     ↓
Pattern Extraction → Model Update → Better Predictions → Real-Time Nudges
```

### Calibration Metrics

Weekly metrics to show accuracy:

- Planned vs. Actual hours
- Optimism ratio (how much you over-estimate)
- Accuracy score (0-100)
- Best/worst task types for estimation
- Best/worst days of week

## Calendar Integration

Multi-calendar support from day one:

- **Google Calendar**: OAuth 2.0 + Calendar API
- **Microsoft Outlook**: OAuth 2.0 + Microsoft Graph
- **Apple iCloud**: CalDAV
- **Generic**: ICS file import

Features:

- Read-only sync
- Selective calendar sync
- Meeting detection
- Focus time block recognition
- Meeting impact analysis

## Development

### Running Tests

```bash
npm test              # Run tests once
npm run test:ui       # Run with UI
```

### Linting

```bash
npm run lint          # Check for issues
```

### Code Style

Uses Prettier for formatting and ESLint for linting. Run:

```bash
npx prettier --write .
```

## Contributing

This is currently a solo project, but contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT

## Roadmap

### Phase 1: Core Data Collection (Weeks 1-2) ✅
- Task CRUD
- Manual time tracking
- Basic IndexedDB storage
- Simple task list UI

### Phase 2: Basic Estimation (Week 3) 🚧
- Historical average by task type
- Smart defaults in task creation
- Planned vs. actual comparison view

### Phase 3: Feedback Loop (Week 4)
- One-tap difficulty rating
- Weekly calibration score
- Simple pattern detection

### Phase 4: Calendar Integration (Weeks 5-6)
- Multi-calendar OAuth
- Event import → task creation
- Meeting impact analysis

### Phase 5: Advanced Estimation (Weeks 7-8)
- Confidence intervals
- Optimism ratio correction
- Energy-aware scheduling
- Nudge system

### Phase 6: Polish & Insights (Weeks 9-10)
- Dashboard with charts
- Pattern insights
- Export/import
- Onboarding flow

## Architecture

See [ARCHITECTURE.md](docs/ARCHITECTURE.md) for detailed architecture documentation.

See [DATA_MODELS.md](docs/DATA_MODELS.md) for data model specifications.

See [TASK_TYPES.md](docs/TASK_TYPES.md) for task type taxonomy.

---

Built with Claude Code 🤖
