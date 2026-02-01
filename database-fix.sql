-- Run this SQL in your Supabase dashboard SQL Editor

-- First, create the handle_updated_at function if it doesn't exist
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Add missing updated_at column to borrowing_records
ALTER TABLE public.borrowing_records ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Create trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_borrowing_records_updated_at ON public.borrowing_records;
CREATE TRIGGER update_borrowing_records_updated_at
  BEFORE UPDATE ON public.borrowing_records
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Add missing role column to profiles table  
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin'));
