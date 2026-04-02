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
