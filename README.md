# SCOACH — AI Training Dashboard

A personal fitness dashboard that connects to your Strava account and uses Claude AI to give personalized coaching insights, visualize your training data, and generate shareable stats cards.


## Features

- **Strava OAuth** — secure login with your Strava account
- **Training Dashboard** — weekly mileage, pace trends, activity breakdown charts
- **AI Coach** — onboarding flow + personalized coaching report powered by Claude
- **Activities** — full activity list with filters and detail view
- **Share Card** — auto-generated monthly stats card with AI caption

## Tech Stack

- **Frontend:** React, Recharts, React Router
- **Backend:** Node.js, Express, express-session
- **APIs:** Strava API, Anthropic Claude API

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/yourusername/scoach.git
cd scoach
```

### 2. Set up the backend

```bash
cd server
npm install
```

Create a `.env` file in the `server/` folder:

```env
STRAVA_CLIENT_ID=your_strava_client_id
STRAVA_CLIENT_SECRET=your_strava_client_secret
STRAVA_REDIRECT_URI=http://localhost:3000/callback
ANTHROPIC_API_KEY=your_anthropic_api_key
SESSION_SECRET=any_random_string
PORT=5001
```

> Get your Strava API credentials at https://www.strava.com/settings/api
> Get your Anthropic API key at https://console.anthropic.com

### 3. Set up the frontend

```bash
cd ../client
npm install
```

### 4. Run the app

In two separate terminals:

```bash
# Terminal 1 — backend
cd server && node index.js

# Terminal 2 — frontend
cd client && npm start
```

Visit `http://localhost:3000` and connect your Strava account.

## Project Structure

```
scoach/
├── client/               # React frontend
│   └── src/
│       ├── components/   # AICoach, Activities, Share
│       ├── pages/        # Landing, Dashboard, Callback
│       └── utils/        # api.js
└── server/               # Express backend
    ├── routes/           # auth.js, strava.js, ai.js
    └── index.js
```

