-- ==========================
-- A2S Labs CRM - Fresh Schema
-- Run this in Supabase SQL Editor
-- ==========================

-- Drop old tables if they exist (clean slate)
DROP TABLE IF EXISTS public.leads CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Profiles table (standalone, no auth.users dependency)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT DEFAULT 'Sales' CHECK (role IN ('Admin', 'Sales')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Leads table
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  contact TEXT NOT NULL,
  status TEXT DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Converted', 'Rejected', 'Ongoing', 'Completed')),
  budget NUMERIC DEFAULT 0,
  category TEXT,
  notes TEXT,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Disable RLS for simplicity (internal tool)
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads DISABLE ROW LEVEL SECURITY;

-- ============================
-- INSERT ADMIN USER
-- ============================
INSERT INTO public.profiles (username, password, role)
VALUES ('azeem', '123', 'Admin');

-- Add more staff like:
-- INSERT INTO public.profiles (username, password, role) VALUES ('sales_user', 'pass123', 'Sales');

-- ============================
-- RAW UPLOADS TABLE
-- ============================
CREATE TABLE IF NOT EXISTS public.raw_uploads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name TEXT,
  phone_number TEXT,
  address TEXT,
  category TEXT,
  rating TEXT,
  review_count TEXT,
  review_snippet TEXT,
  google_maps_url TEXT,
  website TEXT,
  is_processed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.raw_uploads DISABLE ROW LEVEL SECURITY;

-- ============================
-- CONTACTS FEATURE MIGRATION
-- Run these in Supabase SQL Editor if upgrading an existing database
-- ============================
ALTER TABLE public.raw_uploads
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS upload_category TEXT,
  ADD COLUMN IF NOT EXISTS contact_status TEXT DEFAULT 'not_contacted'
    CHECK (contact_status IN ('not_contacted', 'contacted', 'rejected', 'converted'));

-- Index for fast filtering
CREATE INDEX IF NOT EXISTS idx_raw_uploads_contact_status ON public.raw_uploads(contact_status);
CREATE INDEX IF NOT EXISTS idx_raw_uploads_upload_category ON public.raw_uploads(upload_category);
CREATE INDEX IF NOT EXISTS idx_raw_uploads_phone ON public.raw_uploads(phone_number);
CREATE INDEX IF NOT EXISTS idx_raw_uploads_email ON public.raw_uploads(email);

-- ============================
-- LOCATION FIELD ON LEADS
-- ============================
ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS location TEXT;

CREATE INDEX IF NOT EXISTS idx_leads_location ON public.leads(location);

-- ============================
-- FOLLOW-UP FEATURE MIGRATION
-- Run these in Supabase SQL Editor
-- ============================

-- 1. Add follow_up_date column
ALTER TABLE public.raw_uploads
  ADD COLUMN IF NOT EXISTS follow_up_date DATE;

-- 2. Drop the old contact_status check constraint and re-add with 'follow_up' included
--    (PostgreSQL auto-names unnamed constraints as <table>_<column>_check)
ALTER TABLE public.raw_uploads
  DROP CONSTRAINT IF EXISTS raw_uploads_contact_status_check;

ALTER TABLE public.raw_uploads
  ADD CONSTRAINT raw_uploads_contact_status_check
    CHECK (contact_status IN ('not_contacted', 'contacted', 'follow_up', 'rejected', 'converted'));

-- 3. Index for follow-up date queries (dashboard widget)
CREATE INDEX IF NOT EXISTS idx_raw_uploads_follow_up_date ON public.raw_uploads(follow_up_date)
  WHERE contact_status = 'follow_up';
