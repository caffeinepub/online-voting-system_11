# Online Voting System

## Current State
New project, no existing code.

## Requested Changes (Diff)

### Add
- Admin role: create polls with a title, description, and multiple options
- Voter role: browse active polls and cast a vote (one vote per poll)
- Real-time vote tallies visible after voting or when poll is closed
- Poll lifecycle: draft -> active -> closed
- Admin can close a poll manually
- Results page showing vote counts and percentages per option

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend: Poll data model (id, title, description, options, status, createdBy, createdAt). Vote model (pollId, voter principal, optionIndex). CRUD for polls, vote submission, tally query.
2. Authorization: admin principal can create/close polls; any authenticated user can vote once per poll.
3. Frontend: Admin dashboard to create and manage polls. Public poll listing page. Poll detail page with voting UI. Results view with bar chart of vote counts.
