-- Add updated_at column to borrowing_records table
ALTER TABLE public.borrowing_records ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW();

-- Create trigger to auto-update updated_at on borrowing_records
CREATE TRIGGER update_borrowing_records_updated_at
  BEFORE UPDATE ON public.borrowing_records
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
