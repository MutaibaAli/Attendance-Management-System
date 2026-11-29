-- ============================================================
-- EduTrack Pro — SQL Server Setup Script
-- Run this in SQL Server Management Studio (SSMS)
-- Server: DESKTOP-EPEPJEH\SQLEXPRESS
-- Database: EduTrackProDB (keeps any older EduTrackDB schema untouched)
-- ============================================================

USE master;
GO

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'EduTrackProDB')
BEGIN
  CREATE DATABASE EduTrackProDB;
  PRINT 'Database EduTrackProDB created.';
END
GO

USE EduTrackProDB;
GO

-- ── Users table ─────────────────────────────────
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'users')
BEGIN
  CREATE TABLE users (
    id         INT PRIMARY KEY IDENTITY(1,1),
    username   NVARCHAR(50)  NOT NULL UNIQUE,
    password   NVARCHAR(255) NOT NULL,
    email      NVARCHAR(100) NULL,
    full_name  NVARCHAR(100) NULL,
    created_at DATETIME      DEFAULT GETDATE()
  );
  PRINT 'Table users created.';
END
GO

-- ── Students table ──────────────────────────────
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'students')
BEGIN
  CREATE TABLE students (
    id         NVARCHAR(50)  PRIMARY KEY,
    roll_no    NVARCHAR(20)  NOT NULL UNIQUE,
    name       NVARCHAR(100) NOT NULL,
    course     NVARCHAR(50)  NULL,
    semester   NVARCHAR(10)  NULL,
    email      NVARCHAR(100) NULL,
    phone      NVARCHAR(20)  NULL,
    created_at DATETIME      DEFAULT GETDATE()
  );
  PRINT 'Table students created.';
END
GO

-- ── Attendance table ────────────────────────────
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'attendance')
BEGIN
  CREATE TABLE attendance (
    id         INT          PRIMARY KEY IDENTITY(1,1),
    student_id NVARCHAR(50) NOT NULL,
    date       DATE         NOT NULL,
    status     NVARCHAR(10) NOT NULL
      CONSTRAINT CHK_status CHECK (status IN ('present','absent','late')),
    created_at DATETIME     DEFAULT GETDATE(),
    CONSTRAINT FK_att_student FOREIGN KEY (student_id)
      REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT UQ_student_date UNIQUE (student_id, date)
  );
  PRINT 'Table attendance created.';
END
GO

PRINT '============================================';
PRINT 'EduTrackProDB setup complete!';
PRINT 'Now run: npm run seed   (to create dummy admin user)';
PRINT '============================================';
