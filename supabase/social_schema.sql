-- EchoData Social Schema Migrations
-- Execute this in the Supabase SQL Editor

-- 1. Add social columns to public.users
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS anonymous_handle TEXT UNIQUE;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS xp_points INTEGER DEFAULT 0;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS hatchling_level INTEGER DEFAULT 1;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS hatchling_skin TEXT DEFAULT 'Default';

-- 2. Function to generate a random Anonymous Handle
CREATE OR REPLACE FUNCTION generate_anonymous_handle() 
RETURNS TEXT AS $$
DECLARE
  adjectives TEXT[] := ARRAY['Quantum', 'Vortex', 'Cyber', 'Neon', 'Spectral', 'Solar', 'Lunar', 'Alpha', 'Beta', 'Hyper', 'Sonic', 'Crypto', 'Omega', 'Echo', 'Delta'];
  nouns TEXT[] := ARRAY['Phoenix', 'Tiger', 'Blade', 'Nova', 'Pulse', 'Falcon', 'Raptor', 'Shadow', 'Knight', 'Seeker', 'Ghost', 'Matrix', 'Volt', 'Gryphon', 'Aegis'];
  rand_adj TEXT;
  rand_noun TEXT;
  rand_num INTEGER;
  final_handle TEXT;
  attempts INTEGER := 0;
BEGIN
  LOOP
    rand_adj := adjectives[floor(random() * array_length(adjectives, 1)) + 1];
    rand_noun := nouns[floor(random() * array_length(nouns, 1)) + 1];
    rand_num := floor(random() * 900) + 100; -- 3-digit number
    final_handle := rand_adj || rand_noun || rand_num;
    
    -- Verify uniqueness
    IF NOT EXISTS (SELECT 1 FROM public.users WHERE anonymous_handle = final_handle) THEN
      RETURN final_handle;
    END IF;
    
    attempts := attempts + 1;
    IF attempts > 10 THEN
      RETURN final_handle || floor(random() * 1000000)::text;
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql VOLATILE;

-- 3. Trigger to assign anonymous_handle to new users on creation
CREATE OR REPLACE FUNCTION trg_set_anonymous_handle()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.anonymous_handle IS NULL THEN
    NEW.anonymous_handle := generate_anonymous_handle();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER before_insert_users_handle
BEFORE INSERT ON public.users
FOR EACH ROW
EXECUTE FUNCTION trg_set_anonymous_handle();

-- 4. Create Social Challenges Table (Matchmaking / Staking)
CREATE TABLE IF NOT EXISTS public.social_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  challenger_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  staked_points INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, accepted, completed, cancelled, declined
  winner_id UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for Social Challenges
ALTER TABLE public.social_challenges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can insert own challenges" ON public.social_challenges FOR INSERT WITH CHECK (auth.uid() = host_id);
CREATE POLICY "Users can select their own challenges" ON public.social_challenges FOR SELECT USING (auth.uid() = host_id OR auth.uid() = challenger_id);
CREATE POLICY "Users can update their own challenges" ON public.social_challenges FOR UPDATE USING (auth.uid() = host_id OR auth.uid() = challenger_id);

-- 5. Create Active Conversations Table (WebRTC session and AI hints tracking)
CREATE TABLE IF NOT EXISTS public.active_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id UUID REFERENCES public.social_challenges(id) ON DELETE CASCADE,
  channel_name TEXT NOT NULL,
  prompt_injected TEXT, -- AI hint currently active
  audio_url_host TEXT,
  audio_url_challenger TEXT,
  transcript_host TEXT,
  transcript_challenger TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for Active Conversations
ALTER TABLE public.active_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view active conversation room" ON public.active_conversations FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.social_challenges 
    WHERE public.social_challenges.id = challenge_id 
    AND (host_id = auth.uid() OR challenger_id = auth.uid())
  )
);

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE social_challenges;
ALTER PUBLICATION supabase_realtime ADD TABLE active_conversations;

-- 6. Direct Messages Table (Friend-to-Friend Chat)
CREATE TABLE IF NOT EXISTS public.direct_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  receiver_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  message_text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for direct_messages
ALTER TABLE public.direct_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can insert own direct messages" ON public.direct_messages 
  FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Users can view direct messages sent to or by them" ON public.direct_messages 
  FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE direct_messages;
