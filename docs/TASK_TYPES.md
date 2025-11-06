# Task Types Taxonomy

## Overview

Task types are pre-defined categories that help the system learn patterns and provide accurate estimates. Each type has different characteristics in terms of focus requirements, typical duration, and energy drain.

## Pre-defined Task Types

### 1. Deep Work (`deep_work`)

**Description**: Cognitively demanding tasks requiring sustained focus and minimal interruptions.

**Examples**:
- Writing code
- Writing articles or documentation
- Design work (UI/UX, graphics)
- Complex problem solving
- Architecture planning

**Characteristics**:
- **Typical Duration**: 90-180 minutes
- **Focus Level**: Very high
- **Energy Drain**: High
- **Context Switch Cost**: Very high
- **Best Time**: Morning (before meetings)
- **Never After**: 3+ back-to-back meetings

**Default Estimate**:
- First time: 120 minutes
- After learning: User's historical average

**Common Patterns**:
- Takes 1.5-2x longer than estimated
- Highly dependent on time of day
- Rarely completed after 3pm
- Quality drops significantly with interruptions

---

### 2. Review (`review`)

**Description**: Evaluating work done by others or reviewing documentation.

**Examples**:
- Code review
- Document review
- Proofreading
- QA testing
- Design feedback

**Characteristics**:
- **Typical Duration**: 20-45 minutes
- **Focus Level**: Medium-high
- **Energy Drain**: Medium
- **Context Switch Cost**: Medium
- **Best Time**: Any time with 30+ min free
- **Can Do After**: 1-2 meetings

**Default Estimate**:
- First time: 30 minutes
- After learning: User's historical average

**Common Patterns**:
- More predictable than deep work
- Length depends on size of thing being reviewed
- Can be done in "between" time
- Quality consistent throughout day

---

### 3. Meeting (`meeting`)

**Description**: Synchronous communication with one or more people.

**Examples**:
- Team standup
- 1-on-1s
- Client calls
- Planning sessions
- Interviews

**Characteristics**:
- **Typical Duration**: 15-60 minutes (varies widely)
- **Focus Level**: Medium
- **Energy Drain**:
  - Low if < 30 min
  - Medium if 30-60 min
  - High if > 60 min or back-to-back
- **Context Switch Cost**: High (before and after)
- **Impact on Following Work**: Reduces capacity by 20-60%

**Default Estimate**:
- Use calendar duration
- Add 10 min buffer (5 min before, 5 min after)

**Common Patterns**:
- 3+ meetings in a row → afternoon productivity drops 40-60%
- Morning meetings less draining than afternoon
- Video meetings more draining than audio-only
- Large meetings (5+ people) more draining

**Energy Impact Model**:
```
afternoonCapacity = baseCapacity * (1 - (morningMeetings * 0.15))
```

---

### 4. Admin (`admin`)

**Description**: Necessary but low-value administrative tasks.

**Examples**:
- Email processing
- Slack/messaging responses
- Filing expenses
- Calendar organization
- Task planning/organization

**Characteristics**:
- **Typical Duration**: 10-30 minutes
- **Focus Level**: Low
- **Energy Drain**: Low
- **Context Switch Cost**: Low (easy to interrupt)
- **Best Time**: Between meetings or end of day
- **Can Batch**: Yes

**Default Estimate**:
- First time: 15 minutes
- After learning: User's historical average

**Common Patterns**:
- Often takes longer due to distractions
- Parkinson's Law applies (expands to fill time)
- Best done in batches (batch email processing)
- Good "filler" between larger tasks

---

### 5. Learning (`learning`)

**Description**: Acquiring new knowledge or skills.

**Examples**:
- Reading technical articles
- Online courses
- Tutorial following
- Documentation reading
- Research

**Characteristics**:
- **Typical Duration**: 30-90 minutes
- **Focus Level**: Medium-high
- **Energy Drain**: Medium
- **Context Switch Cost**: Medium-high
- **Best Time**: Morning or early afternoon
- **Requires**: Fresh mental state

**Default Estimate**:
- First time: 60 minutes
- After learning: User's historical average

**Common Patterns**:
- Highly variable duration
- Depends on material complexity
- Can trigger "rabbit holes" (takes 2-3x estimate)
- Quality of learning drops after 60 min

---

### 6. Quick Task (`quick_task`)

**Description**: Tasks that should take less than 15 minutes.

**Examples**:
- Bug fixes (small)
- Quick edits
- Sending a message
- Updating a config
- Creating a ticket

**Characteristics**:
- **Typical Duration**: 5-15 minutes
- **Focus Level**: Low
- **Energy Drain**: Very low
- **Context Switch Cost**: Low
- **Best Time**: Any time
- **Can Batch**: Yes

**Default Estimate**:
- First time: 10 minutes
- After learning: User's historical average

**Common Patterns**:
- Users most optimistic about these (often take 2-3x estimate)
- "Quick" tasks often reveal complexity
- Good for low-energy periods
- Can accumulate and become overwhelming

**System Nudge**:
> "You marked this as a 'quick task'. Your quick tasks average 23 minutes, not 10. Adjust?"

---

### 7. Custom (`custom`)

**Description**: User-defined task type for unique workflows.

**Characteristics**:
- User provides initial estimate
- System learns patterns over time
- Treated as new category for pattern detection

**Default Estimate**:
- User's input
- After 5+ completions: Historical average

---

## Task Type Selection Logic

### Automatic Type Suggestion (Future)

Use NLP to suggest type from title/description:

```
Title: "Write API documentation"
→ Suggest: DEEP_WORK

Title: "Review PR #1234"
→ Suggest: REVIEW

Title: "Team standup"
→ Suggest: MEETING

Title: "Fix typo in README"
→ Suggest: QUICK_TASK
```

### Keywords by Type

**Deep Work**:
- "write", "code", "design", "implement", "build", "create", "develop"

**Review**:
- "review", "check", "proofread", "QA", "test", "feedback"

**Meeting**:
- "meeting", "call", "standup", "sync", "1:1", "interview"

**Admin**:
- "email", "slack", "organize", "file", "schedule", "plan"

**Learning**:
- "learn", "read", "study", "research", "tutorial", "course"

**Quick Task**:
- "fix", "update", "quick", "small", "typo", "minor"

---

## Learning Patterns by Task Type

The system tracks these metrics per task type:

### Accuracy Metrics
- Average estimated duration
- Average actual duration
- Estimate accuracy ratio (actual / estimated)
- Standard deviation (confidence interval)

### Context Metrics
- Best time of day for this type
- Best day of week
- Impact of prior meetings
- Impact of prior context switches

### User-Specific Patterns
- Personal optimism ratio per type
- Typical completion rate per type
- Energy curve per type

### Sample Pattern

```json
{
  "userId": "user-123",
  "taskType": "deep_work",
  "name": "Deep Work Pattern",
  "avgActualDuration": 135,
  "avgEstimatedDuration": 90,
  "optimismRatio": 1.5,
  "confidenceInterval": [90, 180],
  "sampleSize": 47,
  "appliesTo": {
    "taskType": "deep_work",
    "timeOfDay": "morning",
    "afterMeetings": false
  },
  "insights": [
    "You consistently underestimate deep work by 50%",
    "You never complete deep work after 3pm",
    "Deep work takes 2x longer after meetings"
  ]
}
```

---

## Future Enhancements

### Dynamic Task Types

Allow users to create custom types with:
- Custom name and icon
- Initial estimate range
- Preferred time of day
- Tags/keywords for auto-detection

### Hierarchical Types

```
DEEP_WORK
  ├─ Coding
  ├─ Writing
  └─ Design

MEETING
  ├─ Standup
  ├─ Planning
  └─ 1:1
```

### Cross-Project Patterns

Learn patterns across similar projects:
- "Backend API work" vs "Frontend UI work"
- "Client projects" vs "Internal projects"

---

**Last Updated**: 2025-01-06
