# SCOACH — AI Training Dashboard

Scoach is a personal AI-powered training dashboard that connects to Strava and turns your training data into actionable insights.

It combines training analytics, performance trends, heart-rate data, and Claude AI to help athletes understand their current fitness, identify areas for improvement, and receive personalized training recommendations.

## Features

### 📊 Performance Analytics

- Training volume and weekly mileage analysis
- Pace and performance trends
- Activity type breakdown
- Training volume over selectable time ranges
- Performance summaries across different periods
- Pace analysis and pace trends
- Heart-rate data from Strava activities
- Weekly performance tracking

### 🤖 AI Coach

- Personalized coaching analysis powered by Anthropic Claude
- Uses recent Strava training data to generate recommendations
- Considers:
  - Training goal
  - Training frequency
  - Running experience
  - Running history
  - Distance
  - Pace
  - Heart rate
  - Recent training load
- Generates:
  - Current fitness assessment
  - Key training statistics
  - Strengths
  - Areas of concern
  - Weekly training plan
  - Main training focus
- Interactive follow-up questions allow the athlete to provide additional context
- AI can refine the training plan based on additional athlete input
- AI results are cached locally to avoid unnecessary Claude API calls

### 🏃 Activities

- View recent Strava activities
- Activity filtering and detailed activity information
- Displays running and cross-training data
- Stores activity data for analytics

### 📈 Training Dashboard

- Overview of recent training
- Weekly activity summaries
- Training trends
- Pace and volume visualizations
- Performance metrics based on Strava data

### 🖼️ Share Card

- Generates a visual summary of training statistics
- Monthly performance statistics
- AI-generated captions for sharing training progress

### 🔐 Strava Integration

- Strava OAuth authentication
- Secure session-based authentication
- Retrieves activity data directly from the Strava API
- Automatically stores activity data for analysis

---

## Tech Stack

### Frontend

- React
- React Router
- Recharts
- Axios

### Backend

- Node.js
- Express
- express-session
- PostgreSQL

### APIs

- Strava API
- Anthropic Claude API

### Data & Analytics

- PostgreSQL
- Strava activity data
- Heart-rate metrics
- Pace and distance analysis
- Time-range based analytics

---

## Architecture

```text
                    ┌─────────────────┐
                    │     Strava      │
                    │      API        │
                    └────────┬────────┘
                             │
                             ▼
┌──────────────┐      ┌───────────────┐
│              │      │    Express    │
│    React     │◄────►│    Backend    │
│   Frontend   │      │               │
│              │      └───────┬───────┘
└──────────────┘              │
                              ▼
                       ┌───────────────┐
                       │  PostgreSQL   │
                       │    Database   │
                       └───────────────┘
                              │
                              │ Training Data
                              ▼
                       ┌───────────────┐
                       │ Claude AI API │
                       │   AI Coach    │
                       └───────────────┘