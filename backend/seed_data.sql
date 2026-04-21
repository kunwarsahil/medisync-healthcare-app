-- ============================================================================
-- HealthDesk Seed Data (SQL Reference)
-- ============================================================================
-- NOTE: Passwords must be bcrypt-hashed. Use the Python seed script instead:
--
--     cd backend
--     venv\Scripts\activate
--     python seed_data.py
--
-- The SQL below is for SCHEMA REFERENCE ONLY.
-- ============================================================================

-- Users (role: ADMIN | DOCTOR | USER)
-- Passwords shown in comments — they must be bcrypt-hashed before insertion.
INSERT INTO users (name, email, password, role) VALUES
  ('Admin',             'admin@medisync.com',   '<bcrypt:admin123>',   'ADMIN'),
  ('Dr. Sarah Johnson', 'sarah@healthdesk.com',   '<bcrypt:doctor123>',  'DOCTOR'),
  ('Dr. Michael Chen',  'michael@healthdesk.com', '<bcrypt:doctor123>',  'DOCTOR'),
  ('Dr. Priya Sharma',  'priya@healthdesk.com',   '<bcrypt:doctor123>',  'DOCTOR'),
  ('Dr. James Wilson',  'james@healthdesk.com',   '<bcrypt:doctor123>',  'DOCTOR'),
  ('Dr. Emily Davis',   'emily@healthdesk.com',   '<bcrypt:doctor123>',  'DOCTOR'),
  ('Alice Thompson',    'alice@example.com',      '<bcrypt:patient123>', 'USER'),
  ('Bob Martinez',      'bob@example.com',        '<bcrypt:patient123>', 'USER'),
  ('Carol White',       'carol@example.com',      '<bcrypt:patient123>', 'USER'),
  ('David Brown',       'david@example.com',      '<bcrypt:patient123>', 'USER');

-- Doctors (user_id references users.id for DOCTOR-role users)
INSERT INTO doctors (name, specialization, start_hour, end_hour, user_id) VALUES
  ('Dr. Sarah Johnson', 'Cardiology',   9, 17, 2),
  ('Dr. Michael Chen',  'Neurology',    8, 16, 3),
  ('Dr. Priya Sharma',  'Orthopedics', 10, 18, 4),
  ('Dr. James Wilson',  'Dermatology',  9, 15, 5),
  ('Dr. Emily Davis',   'Pediatrics',   8, 14, 6);

-- Appointments (patient_id references users.id for USER-role users)
INSERT INTO appointments (doctor_id, patient_id, slot) VALUES
  (1, 7,  '2026-05-15 09:00:00'),
  (1, 8,  '2026-05-15 10:00:00'),
  (2, 9,  '2026-05-15 08:00:00'),
  (3, 7,  '2026-05-16 11:00:00'),
  (4, 8,  '2026-05-16 09:00:00'),
  (5, 10, '2026-05-17 08:00:00');
