# GovFlow — AI-Powered Government Document System

An intelligent document management, SLA tracking, and grievance redressing system designed for Indian e-Governance.

---

## 🛠️ Complete Tech Stack

### **Frontend Stack**
- **Library / Framework**: **React 18** (Vite build engine)
- **Routing**: **React Router DOM v6** (`BrowserRouter`, `Routes`, `Route`)
- **Styling**: **Vanilla CSS3 Design System** (`src/index.css`)
  - CSS Custom Properties (`:root` tokens for Imperial Red, Vanilla Cream, Butter, Gold)
  - Responsive Flexbox & CSS Grid layouts
  - Keyframe animations & glassmorphism overlays
- **Icons & Fonts**: Google Fonts (`Inter`, `Playfair Display`) + Lucide Icons & Unicode Emojis
- **State Management**: React State (`useState`, `useEffect`, `useNavigate`)

### **Backend Stack**
- **Web API**: **FastAPI** (`0.111.1`) + Uvicorn ASGI Server
- **Database & ORM**: **PostgreSQL** + SQLAlchemy (`2.0.31`) + Alembic
- **Caching**: **Redis** (`5.0.7`)
- **Auth & Security**: JWT (`python-jose`), Bcrypt (`passlib`), PyOTP (2FA)

### **AI / ML & Document Intelligence**
- **LLM Engine**: **Google Gemini API** (`google-generativeai`) + OpenAI GPT-4o fallback
- **RAG & Search**: LangChain (`0.2.12`) + **ChromaDB** & **FAISS** vector search
- **OCR Engine**: **EasyOCR** (English, Hindi, Marathi) + Tesseract OCR (`pytesseract`)
- **Text & Embeddings**: PyTorch, Hugging Face Transformers, `sentence-transformers`
- **Task Queue**: **Celery** (`5.4.0`) + Flower Monitoring

---

## 🚀 How to Run the Project

### **1. Running the React Frontend**

Make sure Node.js (v18+) is installed on your system.

```bash
# 1. Navigate to the frontend directory
cd c:\SIH\frontend

# 2. Install dependencies (if not already installed)
npm install

# 3. Start the development server
npm run dev
```

The application will launch locally at:
👉 `http://localhost:3000`

#### Available Frontend Routes:
- `http://localhost:3000/` or `/login/citizen` — **Citizen Portal Login**
- `http://localhost:3000/login/officer` — **Government Officer Portal Login**
- `http://localhost:3000/dashboard/citizen` — **Citizen Dashboard (SLA Trackers, Applications, Document Vault)**

---

### **2. Running the Python Backend**

Make sure Python (3.10+) is installed.

```bash
# 1. Create a virtual environment (optional but recommended)
python -m venv venv
venv\Scripts\activate   # On Windows

# 2. Install backend dependencies
pip install -r requirements.txt

# 3. Launch FastAPI backend server
uvicorn main:app --reload --port 8000
```

The backend API will run at `http://localhost:8000` with Swagger docs at `http://localhost:8000/docs`.

---

## 📁 Project Directory Structure

```
frontend/
├── index.html               # Main HTML entry shell
├── package.json             # React & Vite npm dependencies
├── vite.config.js           # Vite dev server configuration
├── requirements.txt         # Python backend dependencies
├── README.md                # Documentation & execution guide
└── src/
    ├── main.jsx             # React entry point
    ├── App.jsx              # React Router definitions
    ├── index.css            # Unified CSS Design Tokens & Utilities
    ├── components/
    │   ├── Header.jsx       # Header layout component
    │   └── Sidebar.jsx      # Dashboard sidebar menu component
    └── pages/
        ├── CitizenLogin.jsx    # Citizen login page
        ├── OfficerLogin.jsx    # Officer portal login page
        └── CitizenDashboard.jsx# Main citizen dashboard page
```
