-- EchoData PostgreSQL Schema
-- Execute this in your Supabase SQL Editor

-- 1. Users Table (Extends Supabase Auth)
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT NOT NULL,
  phone TEXT,
  full_name TEXT,
  dob DATE,
  gender TEXT,
  country TEXT,
  native_language TEXT,
  tier TEXT DEFAULT 'Bronze',
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  wallet_available DECIMAL(10, 2) DEFAULT 0.00,
  wallet_pending DECIMAL(10, 2) DEFAULT 0.00,
  lifetime_earnings DECIMAL(10, 2) DEFAULT 0.00,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for Users
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can insert own profile" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);

-- 2. Tasks Table (Global available tasks)
CREATE TABLE public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL, -- Voice, Text, Video, Reading
  title TEXT NOT NULL,
  difficulty TEXT,
  time_estimate TEXT,
  base_pay DECIMAL(10, 2) NOT NULL,
  content_payload JSONB, -- The script, sentences, or prompt
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Daily User Tasks (Mapping tasks to users for the day)
CREATE TABLE public.daily_user_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  task_id UUID REFERENCES public.tasks(id),
  assigned_date DATE DEFAULT CURRENT_DATE,
  status TEXT DEFAULT 'available', -- available, completed
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Submissions Table (User uploads)
CREATE TABLE public.submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  task_id UUID REFERENCES public.tasks(id),
  status TEXT DEFAULT 'pending_review', -- pending_review, approved, rejected
  media_url TEXT, -- URL from Supabase Storage
  text_content TEXT, -- If it's a text task
  ai_confidence_score INTEGER,
  quality_flags JSONB,
  payout_amount DECIMAL(10, 2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

-- 5. Wallet Transactions Table
CREATE TABLE public.wallet_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  submission_id UUID REFERENCES public.submissions(id), -- Nullable if withdrawal
  type TEXT NOT NULL, -- earning, withdrawal
  amount DECIMAL(10, 2) NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, completed, failed
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

-- 6. Consent Forms Table
CREATE TABLE public.consent_forms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  signature_name TEXT NOT NULL,
  ip_address TEXT,
  signed_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for Submissions
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can insert own submissions" ON public.submissions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view own submissions" ON public.submissions FOR SELECT USING (auth.uid() = user_id);

-- RLS for Wallet Transactions
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can insert own transactions" ON public.wallet_transactions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view own transactions" ON public.wallet_transactions FOR SELECT USING (auth.uid() = user_id);

-- RLS for Daily User Tasks
ALTER TABLE public.daily_user_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own daily tasks" ON public.daily_user_tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own daily tasks" ON public.daily_user_tasks FOR UPDATE USING (auth.uid() = user_id);

-- RLS for Tasks (read-only for authenticated users)
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can view tasks" ON public.tasks FOR SELECT USING (auth.role() = 'authenticated');

-- Enable Realtime for admin dashboard
ALTER PUBLICATION supabase_realtime ADD TABLE submissions;
ALTER PUBLICATION supabase_realtime ADD TABLE wallet_transactions;
