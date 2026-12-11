-- ============================================================
-- RAMAN INSTITUTE OF TECHNOLOGIES — MySQL schema (for Hostinger)
-- ------------------------------------------------------------
-- Run this once against the MySQL database you create in Hostinger's
-- hPanel (Databases -> MySQL Databases). Easiest way: hPanel -> phpMyAdmin
-- -> select your database -> SQL tab -> paste this whole file -> Go.
--
-- This is the MySQL equivalent of /supabase/schema.sql — same shape,
-- same two tables, so the site works identically either way. See
-- SETUP-GUIDE-HOSTINGER-AND-DATABASE.md for the full walkthrough.
-- ============================================================

CREATE TABLE IF NOT EXISTS rit_data (
  `key`        VARCHAR(191) NOT NULL PRIMARY KEY,
  `value`      LONGTEXT NOT NULL,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- EXAM RESULTS — dedicated per-row table
-- ------------------------------------------------------------
-- Every other collection above (students, attendance, gallery, etc.)
-- is stored as ONE JSON blob per key in rit_data, which is fine for
-- things one admin edits at a time. Exam results are different: many
-- students can submit within seconds of each other, so this table
-- gives each submission its own row (INSERT-only) — concurrent
-- submissions never collide, unlike overwriting one shared blob would.
-- ============================================================

CREATE TABLE IF NOT EXISTS exam_results (
  id              BIGINT PRIMARY KEY,
  roll            VARCHAR(64) NOT NULL,
  name            VARCHAR(191),
  course_id       VARCHAR(191) NOT NULL,
  course_name     VARCHAR(191),
  set_id          VARCHAR(64),
  correct         INT NOT NULL DEFAULT 0,
  total           INT NOT NULL DEFAULT 0,
  percent         INT NOT NULL DEFAULT 0,
  submitted_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  time_taken_sec  INT,
  INDEX idx_exam_results_roll_course (roll, course_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed the known keys so the dashboard's first load is instant instead
-- of showing "not found" for every collection.
INSERT IGNORE INTO rit_data (`key`, `value`) VALUES
  ('students', '[]'), ('attendance', '[]'), ('gallery', '[]'),
  ('alumni', '[]'), ('courses', '[]'), ('news', '[]'),
  ('enquiries', '[]'), ('examresults', '[]'), ('settings', '{}'),
  ('theme', '{"type":"preset","id":"default"}'), ('examQuestions', '{}'),
  ('examUnlocks', '{}'), ('examLocks', '{}'), ('chatbotQuestions', '[]'),
  ('qpSyllabus', '{}'), ('questionPapers', '[]');
