-- Tenant Database Schema (Each Hospital's Database)
-- Run against: each hospital_<tenantId> database

CREATE TABLE IF NOT EXISTS patients (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    age INT NOT NULL,
    diagnosis VARCHAR(500) NOT NULL,
    gender VARCHAR(20) NOT NULL DEFAULT 'OTHER',
    blood_type VARCHAR(15),
    phone VARCHAR(20),
    email VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS doctors (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    specialty VARCHAR(100) NOT NULL,
    years_experience INT DEFAULT 0,
    phone VARCHAR(20),
    email VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS appointments (
    id SERIAL PRIMARY KEY,
    patient_id INT NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id INT NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    date_time TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'SCHEDULED',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_appointments_doctor_date ON appointments(doctor_id, date_time);
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(date_time);

-- Seed test data (optional - remove for clean production DB)
INSERT INTO patients (id, name, age, diagnosis, gender, blood_type, phone, email)
VALUES (1, 'John Doe', 30, 'Flu', 'MALE', 'A_POSITIVE', '0700000000', 'john@example.com'),
       (2, 'Jane Smith', 25, 'Cold', 'FEMALE', 'B_NEGATIVE', '0711111111', 'jane@gmail.com'),
       (3, 'Bob Johnson', 45, 'Flu', 'MALE', 'O_POSITIVE', '0722222222', 'bob@gmail.com')
ON CONFLICT (id) DO NOTHING;

INSERT INTO doctors (id, name, specialty, years_experience, phone, email)
VALUES (1, 'Dr. Smith', 'Cardiology', 10, '0733333333', 'smith@gmail.com'),
       (2, 'Dr. Jones', 'Pediatric', 5, '0744444444', 'drjones@gmail.com')
ON CONFLICT (id) DO NOTHING;

-- Advance SERIAL sequences past seeded IDs so future inserts don't collide
SELECT setval(pg_get_serial_sequence('patients', 'id'), COALESCE(MAX(id), 1)) FROM patients;
SELECT setval(pg_get_serial_sequence('doctors', 'id'), COALESCE(MAX(id), 1)) FROM doctors;
SELECT setval(pg_get_serial_sequence('appointments', 'id'), COALESCE(MAX(id), 1)) FROM appointments;