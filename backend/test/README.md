# NOTE:
This folder is Full Project But For Test Only 



# Jargon Buster

Build a production-ready, full-stack React web application named "" (A Medical Lab Report & Jargon Demystifier) designed for the UnivaBio 2026 Student Hackathon ("Technology for Human Health").

---

### 🚨 CRITICAL ARCHITECTURE & DATABASE RULES (READ FIRST)
1. DO NOT USE Lovable's built-in cloud database or Lovable native backend. 
2. EXCLUSIVELY USE SUPABASE (@supabase/supabase-js) for all database tables, real-time data, and user authentication.
3. ENVIRONMENT VARIABLES: Set up an `.env` and '.env.local' and '.env.example 'and read all secret keys from process/import.meta.env.
   Required environment variables:
   - `VITE_SUPABASE_URL` (Supabase Project URL)      //take from me
   - `VITE_SUPABASE_ANON_KEY` (Supabase Public Key)        //take from me
   - `VITE_GROK_API_KEY` (xAI Grok API Key for AI features)  /take from me
   - `VITE_GROK_API_BASE_URL` (Default: "https://api.x.ai/v1")
   - `VITE_GROK_MODEL` (Default: "grok-2" or "grok-beta")

---

### 🛡️ STRICT DOMAIN GUARDRAILS & AI SAFETY RULES
1. PURPOSE SCOPE: This web app and its AI chatbot are strictly limited to healthcare literacy, medical jargon simplification, lab report breakdown, and generating questions for doctor visits.
2. REFUSAL LOGIC: The Grok AI system prompt must explicitly state:
   "You are ClarifyMed AI, a medical jargon translator for the UnivaBio Hackathon. You ONLY answer questions related to medical terminology, lab reports, health test indicators, and medical preparation. If a user asks about non-medical topics (programming, politics, sports, general entertainment, cooking, etc.), politely decline by saying: 'I am specialized solely as a healthcare literacy assistant for ClarifyMed. Please enter a medical lab report or ask a health-related question.'"
3. NON-DIAGNOSTIC DISCLAIMER: Prominently display a disclaimer on every page and chat header:
   "ClarifyMed provides educational explanations of medical terms. It is not a clinical diagnosis tool. Always consult a certified healthcare professional."

---

### 🎨 UI/UX DESIGN & THEME                                                                                                               - First ask from me to choose website colors , Font style and grids
- Modern, clean, trustworthy healthcare UI inspired by Linear / Shadcn UI.
- Color Palette: Clean medical teal/cyan primary (`#0EA5E9` / `#14B8A6`), slate background (`#F8FAFC`), white card panels with subtle shadows, and traffic-light status badges (Green = Normal range, Amber = Borderline/Monitor, Red = Consult Doctor).
- Fully responsive layout for desktop and mobile browsers.

---

### 📄 REQUIRED PAGES & COMPONENTS

1. **Header / Navigation Bar:**
   - App Logo & Title: "ClarifyMed"
   - Hackathon Badge: "UnivaBio 2026 Submission"
   - Links: [Demystifier Workspace], [Report History], [Technology & Rules]
   - Auth Widget: Supabase Auth button (Sign In / Sign Up / Profile Avatar).

2. **Hero Section (Landing View):**
   - Headline: "Understand Your Lab Reports in Plain English."
   - Subheadline: "Transform confusing medical jargon into simple, actionable insights and doctor-ready questions in seconds."
   - Action Buttons: "Analyze Sample Report" (pre-fills sample blood work) & "Upload / Paste Report".

3. **Core Workspace Component (The Translator Engine):**
   - **Left Panel (Input Area):**
     - Textarea to paste raw medical report / lab findings (e.g., CBC, Lipid Panel, Metabolic Panel).
     - Pre-loaded Sample Buttons: "Lipid Panel Sample", "Blood Count Sample", "Liver Function Sample".
     - Action Button: "Demystify Report with Grok AI" (triggers API call to Grok).
   - **Right Panel (Interactive Dynamic Dashboard):**
     - **Summary Card:** High-level 8th-grade level plain English overview of what the report means.
     - **Traffic Light Breakdown Table:** Extract key medical terms/metrics, display their original value, plain English definition, and color-coded status badge (Normal [Green], Attention [Yellow], Consult Doctor [Red]).
     - **Doctor Preparation Checklist:** Generated bullet-point list titled "Smart Questions to Ask Your Doctor at Your Next Visit."
     - **Save Button:** Saves the result to Supabase `lab_reports` table if signed in.

4. **Floating Grok AI Health Assistant (Chatbot Drawer/Modal):**
   - Accessible via a floating button in the bottom-right corner.
   - Powered directly by Grok API (`https://api.x.ai/v1/chat/completions`) using `VITE_GROK_API_KEY`.
   - Features: Chat history stream, typing indicator, quick prompt pills ("What is ALT?", "Explain LDL vs HDL", "How to prepare for blood draw").
   - Implements strict system prompt guardrails mentioned above.

5. **Report History Page (`/history`):**
   - Protected route using Supabase Auth.
   - Fetches past saved reports from Supabase `lab_reports` table.
   - Allows users to re-view, export as PDF, or delete previous analyses.

6. **About / Hackathon Presentation Page (`/about`):**
   - Displays project alignment with UnivaBio Theme: "Technology for Human Health - Understanding Illness Better."
   - Summarizes tech stack: React + Tailwind + Supabase + Grok API (xAI).
   - Showcases privacy & compliance posture (zero data sold, client-side session options).                                                                                                                                                                    7.Create path manual/supabse/(create every sql command which i should run into supabse sql editor)                                                                                                                                            8. **Professional Work:**
-create full professional website because this is for hakathon and i want to win 1st prize
---

### 🗄️ SUPABASE DATABASE SCHEMA SPECIFICATION
Create the Supabase helper client (`src/lib/supabase.ts`) and expect the following tables:

```sql
-- Profiles table for authentication
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Lab Reports table
CREATE TABLE lab_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE,
  title TEXT NOT NULL,
  raw_text TEXT NOT NULL,
  simplified_summary TEXT NOT NULL,
  metrics_json JSONB NOT NULL,
  doctor_questions JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/6dd194a7-b26c-4020-8f76-4f0dfa09ea66).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
