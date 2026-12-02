# Hospital Management System (Multi-tenant SaaS)

A production-ready multi-tenant hospital management system built with Kotlin/Ktor and React/TypeScript.

## Architecture

- **Single Ktor Backend** serving multiple hospitals
- **Database-per-tenant**: Each hospital gets isolated PostgreSQL database
- **Feature flags** per hospital (doctor booking, inpatient wards, pharmacy, etc.)
- **One React frontend** that adapts per hospital via `/api/config`
- **JWT authentication** with tenant isolation via `X-Tenant-ID` header

## Tech Stack

### Backend
- Kotlin 2.1 + Ktor 3.6
- Exposed ORM + HikariCP
- PostgreSQL (master + per-tenant)
- Flyway migrations
- com.auth0:java-jwt 4.5
- kotlinx.serialization

### Frontend
- React 18 + TypeScript + Vite
- Tailwind CSS
- React Router 6
- Zustand for state
- Axios for API

## Quick Start

### Prerequisites
- JDK 21
- Node.js 20+
- PostgreSQL 16
- Docker (optional)

### Using Docker Compose (Recommended)
```bash
docker-compose up -d
# Backend: http://localhost:8080
# Frontend: http://localhost:3000
```

### Manual Setup

1. **Start databases:**
```bash
# Master DB
createdb hospital_master
psql -d hospital_master -f app/src/main/resources/db/migration/master/V1__master_schema.sql

# Demo tenant DB
createdb hospital_demo
psql -d hospital_demo -f app/src/main/resources/db/migration/tenant/V1__tenant_schema.sql
```

2. **Run backend:**
```bash
./gradlew :app:run
```

3. **Run frontend:**
```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

### Health
- `GET /health` - Health check

### Auth
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token

### Config
- `GET /api/config` - Get hospital config & feature flags (requires auth)

### Patients (requires auth + tenant)
- `GET /patients` - List all
- `GET /patients/{id}` - Get one
- `POST /patients` - Create
- `PUT /patients/{id}` - Update
- `DELETE /patients/{id}` - Delete

### Doctors
- `GET /doctors` - List all
- `GET /doctors/{id}` - Get one
- `POST /doctors` - Create
- `PUT /doctors/{id}` - Update
- `DELETE /doctors/{id}` - Delete

### Appointments
- `GET /appointments` - List all
- `GET /appointments/{id}` - Get one
- `POST /appointments` - Schedule
- `PUT /appointments/{id}/complete` - Complete
- `PUT /appointments/{id}/cancel` - Cancel
- `PUT /appointments/{id}/reschedule` - Reschedule
- `DELETE /appointments/{id}` - Delete

## Multi-tenancy

Each request must include:
```
X-Tenant-ID: demo
Authorization: Bearer <jwt-token>
```

The tenant ID can also be derived from subdomain: `demo.yourdomain.com`

## Feature Flags

Controlled per-hospital via `hospital_config.features` JSONB:
- `doctorBooking` - Patient/Doctor/Appointment management
- `inpatientWards` - Ward/bed management
- `pharmacyInventory` - Drug inventory
- `labManagement` - Lab orders/results
- `mpesaStkPush` - M-Pesa payments
- `insuranceClaims` - Insurance processing
- `patientPortal` - Patient self-service
- `telemedicine` - Video consultations
- `radiology` - Imaging orders
- `pharmacy` - Pharmacy module
- `inventory` - General inventory
- `billing` - Billing/invoicing
- `reports` - Analytics/reports

## Default Credentials

- **Master Admin**: admin / admin123 (tenant: master)
- **Demo Hospital**: Uses tenant `demo` with auto-created DB

## Project Structure

```
├── app/                    # Ktor backend
│   └── src/main/kotlin/utumishiorg/example/app/
│       ├── tenant/         # Multi-tenancy core
│       ├── auth/           # JWT authentication
│       ├── error/          # Error handling & Result monad
│       ├── route/          # API routes
│       ├── service/        # Business logic
│       ├── model/          # Data models
│       └── App.kt          # Application entry
├── frontend/               # React frontend
│   └── src/
│       ├── api/            # API client
│       ├── contexts/       # React contexts (Auth, Tenant)
│       ├── components/     # Reusable components
│       ├── pages/          # Page components
│       └── hooks/          # Custom hooks
├── docker-compose.yml      # Local development
└── .github/workflows/      # CI/CD
```

## License

MIT