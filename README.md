# CarLumo — Used Car Marketplace

Production-ready used car marketplace (Spinny / Cars24 / CarDekho style) with Django + React, Elasticsearch, Redis, and Docker.

## Features

- **Buyers:** Search cars, book inspections/test drives, apply for finance
- **Sellers:** List and manage cars, upload images/documents, view booking requests
- **Admin:** Approve/reject listings, analytics dashboard
- **AI health score:** Rule-based 0–100 score and grade (A/B/C/D) per car

## Tech Stack

- **Backend:** Django, DRF, PostgreSQL, Redis, Elasticsearch, JWT, Celery
- **Frontend:** React, Vite, Axios, React Router, Context API

## Quick Start

### With Docker

```bash
cp .env.example .env
docker compose up --build
```

- Backend API: http://localhost:8000
- Frontend: run separately (see Frontend below)

### Backend (local)

```bash
cd backend
python -m venv venv
venv\Scripts\activate   # Windows
pip install -r requirements.txt
cp ../.env.example ../.env
# Set POSTGRES_* and run PostgreSQL, Redis, Elasticsearch locally
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### Frontend (local)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

### Elasticsearch index (after first run)

```bash
cd backend
python manage.py search_index --rebuild
```

## API Overview

- `POST /api/auth/register/` — Register (body: email, username, password, role)
- `POST /api/auth/token/` — Login (body: email, password)
- `GET /api/listings/search/?q=...&min_price=...&fuel_type=...` — Search listings
- `GET /api/listings/public/<slug>/` — Listing detail
- `GET /api/listings/<slug>/health/` — Health score
- `GET/POST /api/bookings/` — Buyer bookings
- `GET/POST /api/finance/applications/` — Finance applications
- Seller: `GET/POST /api/listings/`, `.../listings/<slug>/images/`, `.../seller/bookings/`
- Admin: `GET /api/admin/listings/?status=PENDING`, `PATCH /api/admin/listings/<slug>/approve/`, `GET /api/analytics/dashboard/`

## License

MIT
