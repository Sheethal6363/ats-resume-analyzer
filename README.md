# ResumeIQ AI - AI-Powered Resume Analyzer & Career SaaS Platform

ResumeIQ AI is a production-ready, full-stack SaaS platform designed for candidates, software engineers, and job seekers to optimize their resumes for Fortune 500 ATS (Applicant Tracking Systems) and HR recruiters.

Powered by Google AI Studio's **Gemini 2.5 Flash SDK (`@google/genai`)**, ResumeIQ AI delivers surgical resume parsing, 6-metric ATS scoring, Job Description matching, STAR bullet rewriting, cover letter generation, technical mock interviews, GitHub audits, interactive resume building, and job application tracking.

---

## 🚀 Key Features

### 1. 📄 Resume Upload & File Parsing
- **Format Support**: Upload PDF (`pdf-parse`), DOCX (`mammoth`), and TXT files up to **5 MB**.
- **AI Structured Extraction**: Parses candidate contact details, skills, experience, education, projects, certifications, and achievements into structured MongoDB models.
- **Version Control & Snapshots**: Tracks resume version history over time.

### 2. 📊 AI ATS Resume Analyzer
- **6 Core Metrics**: Evaluates **ATS Rank (0-100)**, **Grammar**, **Formatting**, **Readability**, **Keyword Density**, and **Professionalism Tone**.
- **Line-by-Line Diagnostics**: Strengths, weaknesses, missing tech stacks, high-impact action verbs, grammar corrections, and recruiter verdicts.

### 3. 🎯 Job Description Matcher
- Compare uploaded or pasted resumes against any target Job Description.
- Calculates **Match %**, missing technologies, keyword compliance, and customized learning roadmaps.

### 4. ✍️ AI Resume Bullet Rewriter
- Rewrite resume bullet points using the **STAR/CAR** framework with quantifiable metrics and active verbs.
- Side-by-side **Before vs After** comparison with 1-click clipboard copying.

### 5. ✉️ Multi-Tone Cover Letter Generator
- Generate tailored cover letters matching target role and company.
- Supports **Professional**, **Friendly**, **Executive**, and **Creative** tones.
- Instant **PDF Export** (`pdfkit`).

### 6. 🤖 AI Career Coach & Company Readiness
- Calculate readiness score for companies like **Google**, **Meta**, **Stripe**.
- Skill gap analysis, salary range predictions, and 24/7 AI career chat advice.

### 7. 🎙️ AI Mock Interview Assistant
- Practice **HR**, **Technical**, **Behavioral**, **Coding**, and **Project** interview rounds.
- Scores candidate responses on **Confidence**, **Technical Accuracy**, **Communication**, and **Grammar**.

### 8. 🐙 GitHub & LinkedIn Portfolio Optimizer
- Audit GitHub user profile: language breakdown, repo quality, project diversity score, and README suggestions.
- Generate recruiter-optimized LinkedIn **Headline**, **About Section**, and **SEO Keywords**.

### 9. 🎨 Interactive ATS Resume Builder
- Choose from multiple ATS-compatible templates.
- Live WYSIWYG editor with instant **PDF Download**.

### 10. 📌 Job Application Kanban Tracker
- Track applications across **Wishlist**, **Applied**, **Interview**, **Offer**, and **Rejected**.

---

## 🛠️ Tech Stack

### Frontend
- **React.js** (Vite build engine)
- **Tailwind CSS** (Glassmorphism & glowing gradients)
- **React Router DOM v6** (Protected & Guest route guards)
- **Recharts** (ATS trends, skill radar, keyword density charts)
- **Framer Motion** (Smooth micro-animations & transitions)
- **React Dropzone** (Drag & drop file uploader)
- **React Hot Toast** (Toast notifications)
- **React Icons & Lucide Icons**

### Backend
- **Node.js** & **Express.js** (MVC Architecture)
- **MongoDB** & **Mongoose ODM**
- **@google/genai** (Official Google AI Studio SDK using `gemini-2.5-flash`)
- **Multer** (5MB file size limit & validation)
- **pdf-parse** & **mammoth** (PDF and DOCX text extraction)
- **pdfkit** (PDF generation)
- **JWT** & **bcryptjs** (Authentication & password hashing)
- **Helmet**, **CORS**, **Rate Limiting**, **Express Validator** (Security middleware)

---

## 📁 Directory Structure

```
resume-analyzer/
├── client/                      # React Vite Frontend
│   ├── src/
│   │   ├── components/          # Navbar, Sidebar, ScoreMeter, ProtectedRoute
│   │   ├── context/             # AuthContext, ThemeContext, ResumeContext
│   │   ├── pages/               # Dashboard, Resumes, Analyzer, JobMatch, Improver, CoverLetter, CareerCoach, MockInterview, Portfolio, Builder, Tracker, Auth
│   │   ├── services/            # Axios API client
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tailwind.config.js
│   └── vite.config.js
└── server/                      # Express Node.js Backend
    ├── config/                  # MongoDB setup
    ├── controllers/             # Auth, Resume, Analysis, Match, Improvement, CoverLetter, Career, Interview, Builder, Tracker
    ├── middleware/              # JWT Protect, Multer Upload, Rate Limiter, Error Handler
    ├── models/                  # User, Resume, ResumeAnalysis, ResumeVersion, JobMatch, Application, Interview, Roadmap, CoverLetter, GitHubReport, LinkedInReport
    ├── routes/                  # REST API routes
    ├── services/                # Gemini 2.5 Flash SDK, File Parser, PDF Generator, GitHub API
    ├── server.js
    └── .env.example
```

---

## ⚙️ Installation & Setup Guide

### Prerequisites
- Node.js (v18+)
- npm or yarn
- MongoDB (Local service or MongoDB Atlas URI)
- Google AI Studio API Key (Gemini API)

### 1. Setup Backend Server
```bash
cd server
npm install
```

Create a `.env` file in the `server/` directory:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/resumeiq
JWT_SECRET=your_super_secret_jwt_key
GEMINI_API_KEY=your_gemini_api_key_from_google_ai_studio
CLIENT_URL=http://localhost:5173
```

Start the backend dev server:
```bash
npm run dev
```

### 2. Setup Frontend Client
Open a new terminal window:
```bash
cd client
npm install
npm run dev
```

The application will be running at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

---

## 🔗 API Endpoint Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/auth/register` | User registration |
| `POST` | `/auth/login` | JWT User login |
| `POST` | `/resume/upload` | Upload PDF/DOCX resume & parse with Gemini AI |
| `GET` | `/resume` | List all candidate resumes |
| `DELETE` | `/resume/:id` | Delete resume & versions |
| `POST` | `/resume/analyze` | Run 6-metric Fortune 500 ATS audit |
| `POST` | `/job/match` | Compare resume against Job Description |
| `POST` | `/resume/improve` | Rewrite section with STAR action verbs |
| `POST` | `/cover-letter` | Generate personalized multi-tone cover letter |
| `POST` | `/cover-letter/export` | Download Cover Letter as PDF |
| `POST` | `/career/roadmap` | Calculate readiness score & skill gap matrix |
| `POST` | `/interview/questions` | Generate tailored mock interview questions |
| `POST` | `/interview/evaluate` | Evaluate candidate interview answer |
| `POST` | `/career/github/analyze` | Audit GitHub repository profile |
| `POST` | `/career/linkedin/optimize` | Generate LinkedIn headline & about section |
| `POST` | `/builder/export` | Export custom ATS resume as PDF |
| `GET` | `/applications` | List Job Tracker applications |

---

## 📜 License
MIT License. Developed with Google Gemini 2.5 Flash SDK.
