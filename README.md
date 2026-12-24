# AI Business Analytics Dashboard

An intelligent, full-stack Business Analytics and Forecasting Dashboard.

## 🚀 Overview

The AI Business Analytics Dashboard helps businesses upload historical sales data, generate actionable insights using Google's Gemini AI, and forecast future trends. It features authenticated access (including Google authentication), multi-business profile management, dynamic charts, and a conversational AI assistant with multilingual responses.

## 🔗 Live Demo

- **App:** https://microbizcopilot.vercel.app
- **API:** https://api-node-microbiz-copilot.onrender.com

## 🌟 Key Features

- **Authentication:** Email/password registration and login, plus Google authentication.
- **Business Management:** Create, select and switch between business profiles.
- **Data Upload:** Upload `.csv` and `.xlsx` files, parsed and stored against the active business.
- **Interactive Dashboard:** Historical data and forecasts displayed with Recharts.
- **AI-Driven Insights:** Plain-language insights on growth, sales dips and opportunities, powered by Gemini.
- **AI Chat Assistant:** Ask questions about your uploaded data and forecasts.
- **Multilingual AI Responses:** AI responses are available in multiple languages.
- **Peak Hours Analysis:** Time values in sales data are parsed for peak-hour analysis.
- **Category Classification:** Sales data is classified by category.

## 🛠️ Technology Stack

**Frontend:** React 19, Vite, React Router DOM v7, Recharts, Lucide React, React Context API

**Backend:** Node.js, Express.js 5, MongoDB / Mongoose, JSON Web Tokens, bcryptjs, multer, csv-parser, xlsx, `@google/generative-ai`, simple-statistics

## 📂 Project Architecture

### Client (`/client/src/`)

- `components/`: Reusable UI (`Sidebar.jsx`, `TopNav.jsx`, `AIChatAssistant.jsx`)
- `pages/`: `Auth.jsx`, `Dashboard.jsx`, `UploadCenter.jsx`, `Insights.jsx`, `Forecast.jsx`, `Analytics.jsx`, `BusinessSelect.jsx`, `Profile.jsx`
- `context/`: `AuthContext.jsx`, `BusinessContext.jsx`, `AnalyticsContext.jsx`, `ToastContext.jsx`
- `utils/`: `currencyFormatter.js`

### Server (`/server/`)

- `models/`: `User.js`, `Business.js`, `ParsedData.js`, `Analytics.js`
- `routes/`: `authRoutes.js`, `businessRoutes.js`, `uploadRoutes.js`, `analyticsRoutes.js`
- `services/`: `parserService.js`, `forecastingService.js`, `insightsService.js`, `analyticsService.js`
- `middleware/`: `authMiddleware.js`
- `server.js`: Entry point, Express configuration and database connection

## ⚙️ Setup and Installation

### Prerequisites

- [Node.js](https://nodejs.org/) 20.19+ or 22.12+
- [MongoDB](https://www.mongodb.com/) (local or Atlas)
- Google Gemini API key
- Google authentication credentials

### 1. Clone the repository

```bash
git clone <repository_url>
cd <project_directory>
```

### 2. Backend setup

```bash
cd server
npm install
```

Create a `.env` file in `server/`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ai_sales_analytics
JWT_SECRET=your_super_secret_jwt_key
GEMINI_API_KEY=your_google_gemini_api_key
```

<!-- TODO: Add the environment variables used by Google authentication (server and/or client). -->

Start the server (runs at http://localhost:5000):

```bash
npm run dev
```

### 3. Frontend setup

In a new terminal, from the project root:

```bash
cd client
npm install
npm run dev
```

The client runs at http://localhost:5173.

## 📡 API Endpoints

### Auth (`/api/auth`)

- `POST /register`: Create a new user account
- `POST /login`: Log in and receive a JWT

<!-- TODO: Add the Google authentication endpoint. -->

### Business (`/api/business`)

- `GET /`: List the user's businesses
- `POST /`: Create a business profile

### Uploads (`/api/upload`)

- `POST /`: Upload and process sales data

### Analytics (`/api/analytics`)

- `GET /:businessId`: Aggregated data, AI insights and forecasts
