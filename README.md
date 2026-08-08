# ReqArchitect - FRD Generator

A comprehensive full-stack application for generating Functional Requirements Documents (FRD) through AI-powered guided requirement discovery.

## Architecture

```
Frontend (Next.js + ShadCN UI)
        ↓
Backend API (Node.js + Express + TypeScript)
        ↓
AI Layer (GPT-4 Integration)
        ↓
MySQL Database (via Sequelize ORM)
```

## Quick Start

### Prerequisites

- Node.js 18+
- MySQL 8.0+
- OpenAI API Key

### Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your credentials

npm install
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

## Features

### Core Modules

1. **Authentication & Security** - Login, password management, MFA
2. **User & Role Management** - Profiles, roles, permissions
3. **Billing & Orders** - Order management, GST compliance
4. **Inventory & Purchasing** - Product catalog, stock tracking
5. **Pricing & Promotions** - Retail/wholesale pricing, discounts
6. **Service Management** - Service booking, job cards
7. **Notifications** - Push, SMS, email
8. **Reporting & Analytics** - Dashboards, reports
9. **Integrations** - Payment gateways, accounting software
10. **Deployment** - Mobile apps, web, deployment models

### AI-Powered Features

- **Dynamic Module Generation**: AI analyzes project description and generates relevant modules
- **Intelligent Questionnaires**: Conditional branching questions adapt to answers
- **FRD Generation**: Automatically generates structured FRD from answers

### Branching Logic Example

```
If GST billing = Yes → Ask:
  - GST slabs?
  - HSN code mapping?
  - E-invoicing required?
  - Reverse charge mechanism?

If Social Login = Enabled → Ask:
  - Providers? (Google, Facebook, Apple)
  - OAuth handling?
```

## API Endpoints

### Projects
- `POST /api/projects` - Create project
- `GET /api/projects` - List projects
- `GET /api/projects/:id` - Get project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `POST /api/projects/:id/generate-modules` - Generate modules with AI

### Questionnaire
- `POST /api/questionnaire/generate-questions` - Generate questions for module
- `GET /api/questionnaire/:projectId` - Get all questions for project
- `POST /api/questionnaire/:projectId/save-answers` - Save answers
- `GET /api/questionnaire/:projectId/answers` - Get all answers

### FRD
- `POST /api/frd/generate/:projectId` - Generate FRD
- `GET /api/frd/:projectId` - Get FRD
- `GET /api/frd/export-pdf/:projectId` - Export as PDF
- `GET /api/frd/export-markdown/:projectId` - Export as Markdown

## Technical Stack

### Frontend
- Next.js 14 (App Router)
- TypeScript
- ShadCN UI
- Tailwind CSS
- Zustand (State Management)
- React Query (Server State)

### Backend
- Node.js
- Express
- TypeScript
- Sequelize ORM
- MySQL 8.0
- JWT Authentication

### AI
- OpenAI GPT-4
- Dynamic module generation
- Intelligent question branching

## Database Schema

See `backend/src/models/index.ts` for complete schema.

### Key Tables
- users
- projects
- modules
- sub_modules
- questions
- answers
- frd_documents
- functional_requirements
- user_flows
- integrations
- decisions

## Development Phases

### Phase 1 (MVP)
- Project creation
- Module generation
- Static questionnaire
- Basic FRD generation

### Phase 2
- Dynamic branching
- AI question generation
- Editable answers

### Phase 3
- Export (PDF/DOCX)
- Multi-user collaboration
- Templates

### Phase 4 (Advanced)
- Voice-based requirement capture
- Auto UI wireframe generation
- API schema generation

## License

MIT
# AI-Generated-Functional-Requirement-documents-FRD-
