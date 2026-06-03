-- EchoData Referral System + Schema Fixes
-- Run AFTER schema.sql and social_schema.sql in Supabase SQL Editor

-- ── 1. Fix submissions table (columns used by task pages) ─────────────
ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS file_urls JSONB;
ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

-- ── 2. Add quality_score to users (used by dashboard) ─────────────────
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS quality_score INTEGER DEFAULT 0;

-- ── 3. Add referral_code to users (one unique code per user) ──────────
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS referral_code TEXT UNIQUE;

-- ── 4. Referrals table (one row per successful redemption) ────────────
CREATE TABLE IF NOT EXISTS public.referrals (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code           TEXT NOT NULL,                                       -- code that was used
  referrer_id    UUID REFERENCES public.users(id) ON DELETE CASCADE,  -- code owner
  referred_id    UUID REFERENCES public.users(id) ON DELETE SET NULL, -- new user who used it
  status         TEXT NOT NULL DEFAULT 'pending',                     -- pending | rewarded | fraud
  referred_ip    TEXT,                                                -- for fraud detection
  referred_at    TIMESTAMPTZ DEFAULT NOW(),
  rewarded_at    TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_referrals_code        ON public.referrals(code);
CREATE INDEX IF NOT EXISTS idx_referrals_referrer    ON public.referrals(referrer_id);
CREATE INDEX IF NOT EXISTS idx_referrals_referred    ON public.referrals(referred_id);

-- RLS: users see their own rows; service role manages everything
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "referrals_select_own" ON public.referrals
  FOR SELECT USING (auth.uid() = referrer_id OR auth.uid() = referred_id);

-- ── 5. Realtime for referrals ──────────────────────────────────────────
ALTER PUBLICATION supabase_realtime ADD TABLE public.referrals;
