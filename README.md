# ZeroDay AI — Autonomous Code Security & Remediation Engine

ZeroDay AI is an enterprise-grade, real-time code security auditing platform. It combines static Abstract Syntax Tree (AST) parsing with large language model intelligence to detect zero-day vulnerabilities, sanitize malicious injection payloads, and automatically generate production-ready code patches.

Built with a high-throughput **FastAPI** backend and a responsive **React / TypeScript** frontend, ZeroDay AI integrates directly with **Google GenAI (Gemini 3.6 Flash)** and streams real-time telemetry to **Google Cloud Firestore** for persistent security compliance and auditing.

---

## Key Features

* **Polyglot AST & Pattern Analysis:** Performs deep static analysis on source code to detect execution sinks, unformatted query concatenations, and unsafe memory access points before execution.
* **Autonomous AI Auto-Patching:** Leverages Gemini 3.6 Flash to analyze OWASP risk vectors, evaluate contextual impact, and generate drop-in refactored code fixes.
* **Real-Time Guardrail Engine:** Acts as a high-speed security proxy to inspect incoming API requests and LLM prompt payloads, quarantining malicious vectors in under 200 milliseconds.
* **Cloud Telemetry & Audit Trail:** Automatically logs every security scan, risk assessment score, and latency metric to Google Cloud Firestore.
* **Interactive Threat Analytics:** Provides an executive dashboard to monitor protected fleet services, total scanned endpoints, and risk metrics.

---

## Technical Architecture

                            +-----------------------------------+
                            |      React + TypeScript UI        |
                            |     (Tailwind / TanStack Router)  |
                            +-----------------+-----------------+
                                              |
                                              v
                            +-----------------+-----------------+
                            |      FastAPI Python Backend       |
                            |    (REST API & Payload Proxy)     |
                            +--------+----------------+---------+
                                     |                |
            +------------------------+                +------------------------+
            |                                                                  |
            v                                                                  v
+---------------+---------------+                                +-----------------+---------------+
|   Abstract Syntax Tree (AST)  |                                |    Google GenAI SDK (Gemini)    |
|   Static Analysis Parser      |                                |     Vulnerability Remediation   |
+-------------------------------+                                +-----------------+---------------+
|
v
+-----------------+---------------+


---

## Technology Stack

### Backend
* **Language / Framework:** Python 3.11+, FastAPI, Uvicorn
* **AI Engine & SDK:** `google-genai` (Gemini 3.6 Flash)
* **Cloud Infrastructure:** Google Cloud Firestore (`google-cloud-firestore`), Google Cloud Storage
* **Analysis Engine:** Python `ast` module, Custom Regex Guardrails

### Frontend
* **Framework:** React 18, TypeScript, Vite
* **Routing & State:** TanStack Router, TanStack Query
* **Styling & UI:** Tailwind CSS, Lucide Icons

---

## Google Hackathon Compliance Matrix

| Hackathon Requirement | Project Implementation | Technical Verification |
| :--- | :--- | :--- |
| **1. AI Model (Gemini 3.5+)** | Powered by **Gemini 3.6 Flash** via official Google API endpoints. | Live generation of OWASP threat reports and code patch diffs in the UI. |
| **2. Google Framework / SDK** | Integrated via official **`google-genai`** Python SDK. | Dynamic model orchestration and structured output parsing in backend routes. |
| **3. Google Cloud Service** | **Google Cloud Firestore** persistent logging (`audit_logs` collection). | Real-time telemetry streaming observable in the Google Cloud / Firebase Console. |

---

## Getting Started

### Prerequisites

* **Python:** `3.11` or higher
* **Node.js:** `v18.0.0` or higher
* **npm:** `v9.0.0` or higher
* **Google Cloud Account:** Firebase Project with Firestore enabled

---

### Local Installation & Setup

#### 1. Clone the Repository
```bash
git clone [https://github.com/your-username/ZeroDay-AI.git](https://github.com/your-username/ZeroDay-AI.git)
cd ZeroDay-AI

2. Backend SetupNavigate to the backend directory:Bashcd backend
Create and activate a virtual environment:Bashpython -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
Install dependencies:Bashpip install -r requirements.txt
Add your Firebase Service Account Credentials:Place your private key JSON file in the backend/ directory named firebase-key.json.Environment Configuration:Create a .env file in backend/:Code snippetGEMINI_API_KEY=your_gemini_api_key_here
FIREBASE_CREDENTIALS_PATH=firebase-key.json
PORT=8000
Start the API Server:Bashpython main.py --server
3. Frontend SetupOpen a new terminal window and navigate to the frontend directory:Bashcd frontend
Set Execution Policy (Windows PowerShell only, if needed):PowerShellSet-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
Install Node modules:Bashnpm install
Environment Configuration:Create a .env file in frontend/:Code snippetVITE_API_BASE_URL=http://localhost:8000
Start the Vite Development Server:Bashnpm run dev
Access the application in your browser at http://localhost:8080/.API Endpoints OverviewMethodEndpointDescriptionGET/healthServer status and database connectivity checkPOST/api/auditAccepts code snippet, runs AST checks, invokes Gemini AI for remediationPOST/api/guardrailEvaluates real-time request payloads for prompt injection or malicious inputGET/api/logsFetches historical security audit records from Google Cloud FirestoreDirectory StructureZeroDay-AI/
├── backend/
│   ├── main.py                  # FastAPI server entry point & routing
│   ├── firebase-key.json        # Google Cloud service account key
│   ├── requirements.txt         # Python dependencies
│   └── services/
│       ├── ast_scanner.py       # AST static analysis module
│       ├── gemini_service.py    # Google GenAI SDK integration
│       └── cloud_logger.py      # Firestore database writer
├── frontend/
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── routes/              # TanStack Router pages (index, overview, audit-logs)
│   │   └── lib/                 # API client utilities
│   ├── package.json
│   └── vite.config.ts
└── README.md
LicenseThis project is licensed under the MIT License — see the LICENSE file for details.




|     Google Cloud Firestore      |
|     Persistent Audit Logs       |
+---------------------------------+
"# ZeroDay-AI" 
