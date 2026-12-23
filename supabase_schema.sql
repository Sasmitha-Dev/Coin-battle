-- ============================================================================
-- Coin Battle — Supabase Database Schema & Row Level Security (RLS)
-- Run this entire script in your Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Users Table (tracks role: 'admin' | 'user' and status: 'active' | 'suspended' | 'banned')
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE,
  username TEXT NOT NULL DEFAULT 'Player_One',
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'banned')),
  coin_balance INTEGER NOT NULL DEFAULT 0,
  free_coins INTEGER NOT NULL DEFAULT 0,
  paid_coins INTEGER NOT NULL DEFAULT 0,
  referral_code TEXT UNIQUE,
  referred_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1b. Player Profiles & Wallets (linked to users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id TEXT PRIMARY KEY,
  email TEXT,
  name TEXT NOT NULL DEFAULT 'Player_One',
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'banned')),
  banned BOOLEAN NOT NULL DEFAULT false,
  tier TEXT NOT NULL DEFAULT 'Pro Tier',
  bio TEXT NOT NULL DEFAULT 'Competitive tactician & community bettor.',
  favorite_game TEXT NOT NULL DEFAULT 'valorant',
  coin_balance INTEGER NOT NULL DEFAULT 0,
  free_coins INTEGER NOT NULL DEFAULT 0,
  paid_coins INTEGER NOT NULL DEFAULT 0,
  last_daily_claim TEXT,
  referral_code TEXT UNIQUE,
  referred_by TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.users ADD COLUMN IF NOT EXISTS referral_code TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS referred_by TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS free_coins INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS paid_coins INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'user';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS banned BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS referral_code TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS referred_by TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS free_coins INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS paid_coins INTEGER NOT NULL DEFAULT 0;

-- Auto-create rows in public.users and public.profiles when a user signs up in Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT;
  v_ref TEXT;
BEGIN
  v_name := COALESCE(NEW.raw_user_meta_data->>'username', NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1), 'Player_One');
  v_ref := 'CB-' || upper(left(NEW.id::text, 6));

  INSERT INTO public.users (id, email, username, role, status, coin_balance, free_coins, paid_coins, referral_code)
  VALUES (NEW.id::text, NEW.email, v_name, 'user', 'active', 80, 80, 0, v_ref)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.profiles (id, email, name, role, status, banned, tier, coin_balance, free_coins, paid_coins, last_daily_claim, referral_code)
  VALUES (NEW.id::text, NEW.email, v_name, 'user', 'active', false, 'Contender', 80, 80, 0, 'claimed', v_ref)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_auth_user();

-- 2. Bank Transfer Coin Purchase Requests (Manual Verification Queue)
CREATE TABLE IF NOT EXISTS public.payment_requests (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL,
  player_name TEXT NOT NULL,
  package_name TEXT NOT NULL,
  coin_amount INTEGER NOT NULL,
  price_label TEXT NOT NULL,
  reference_code TEXT NOT NULL,
  sender_bank TEXT NOT NULL DEFAULT '',
  receipt_name TEXT NOT NULL DEFAULT '',
  receipt_data TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'waiting for payment verification', -- 'waiting for payment verification' | 'verified' | 'rejected'
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Community Bets & Wager Lobbies
CREATE TABLE IF NOT EXISTS public.bets (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  game TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'pool', -- 'pool' | 'wager' | 'upcoming'
  status TEXT NOT NULL DEFAULT 'live', -- 'live' | 'open' | 'upcoming' | 'settled'
  creator TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  min_bet INTEGER NOT NULL DEFAULT 100,
  max_bet INTEGER NOT NULL DEFAULT 2500,
  participants INTEGER NOT NULL DEFAULT 0,
  opt_a_id TEXT NOT NULL DEFAULT 'opt-a',
  opt_a_label TEXT NOT NULL,
  opt_a_pool INTEGER NOT NULL DEFAULT 0,
  opt_a_backers INTEGER NOT NULL DEFAULT 0,
  opt_b_id TEXT NOT NULL DEFAULT 'opt-b',
  opt_b_label TEXT NOT NULL,
  opt_b_pool INTEGER NOT NULL DEFAULT 0,
  opt_b_backers INTEGER NOT NULL DEFAULT 0,
  winner_option_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.bets ADD COLUMN IF NOT EXISTS winner_option_id TEXT;

-- 4. Per-Bet Community Comments
CREATE TABLE IF NOT EXISTS public.bet_comments (
  id TEXT PRIMARY KEY,
  bet_id TEXT NOT NULL REFERENCES public.bets(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. User Placed Bets
CREATE TABLE IF NOT EXISTS public.user_bets (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL DEFAULT 'player-one',
  bet_id TEXT NOT NULL,
  title TEXT NOT NULL,
  game TEXT NOT NULL,
  option_id TEXT NOT NULL,
  option_label TEXT NOT NULL,
  stake INTEGER NOT NULL,
  potential_payout INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'active', -- 'active' | 'won' | 'lost'
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Coin Economy Ledger / Transactions
CREATE TABLE IF NOT EXISTS public.transactions (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL DEFAULT 'player-one',
  type TEXT NOT NULL, -- 'bet_placed' | 'bet_won' | 'deposit' | 'bonus'
  label TEXT NOT NULL,
  amount INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Community Lounge Feed Posts
CREATE TABLE IF NOT EXISTS public.community_posts (
  id TEXT PRIMARY KEY,
  author TEXT NOT NULL,
  avatar TEXT NOT NULL,
  badge TEXT NOT NULL DEFAULT 'Contender',
  game TEXT NOT NULL DEFAULT 'all',
  message TEXT NOT NULL,
  likes INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Live URL on bets & moderation flag on bet_comments
ALTER TABLE public.bets ADD COLUMN IF NOT EXISTS live_url TEXT DEFAULT '';
ALTER TABLE public.bets ADD COLUMN IF NOT EXISTS creator_id TEXT;
ALTER TABLE public.bets ADD COLUMN IF NOT EXISTS managers JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.bet_comments ADD COLUMN IF NOT EXISTS is_hidden BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS creator_id TEXT;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS managers JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.game_rooms ADD COLUMN IF NOT EXISTS creator_id TEXT;
ALTER TABLE public.game_rooms ADD COLUMN IF NOT EXISTS managers JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.room_posts ADD COLUMN IF NOT EXISTS creator_id TEXT;

-- 8. Admin-Organized Events
CREATE TABLE IF NOT EXISTS public.events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  game TEXT NOT NULL DEFAULT 'valorant',
  description TEXT NOT NULL DEFAULT '',
  poster_url TEXT NOT NULL DEFAULT '',
  starts_at TEXT NOT NULL DEFAULT 'Upcoming',
  prize_pool INTEGER NOT NULL DEFAULT 1000,
  status TEXT NOT NULL DEFAULT 'upcoming', -- 'upcoming' | 'live' | 'cancelled' | 'completed'
  created_by TEXT NOT NULL DEFAULT 'ArenaAdmin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Global & Private User Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id TEXT PRIMARY KEY,
  target_player_id TEXT, -- NULL means global broadcast to all users
  target_player_name TEXT DEFAULT 'All Users',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'global', -- 'global' | 'private' | 'match' | 'event'
  sender TEXT NOT NULL DEFAULT 'ArenaAdmin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Organizer Game Rooms, Posters & Reactions
CREATE TABLE IF NOT EXISTS public.game_rooms (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  game TEXT NOT NULL DEFAULT 'valorant',
  organizer TEXT NOT NULL,
  live_url TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.room_posts (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL REFERENCES public.game_rooms(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  title TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  poster_url TEXT NOT NULL DEFAULT '',
  reactions JSONB NOT NULL DEFAULT '{"hype":0,"gg":0,"love":0,"clutch":0}'::jsonb,
  hidden_reactions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.room_comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES public.room_posts(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  text TEXT NOT NULL,
  is_hidden BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Supported Games (Admin can add new games)
CREATE TABLE IF NOT EXISTS public.games (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  short TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#22d3ee',
  image TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public games access" ON public.games;
CREATE POLICY "Public games access" ON public.games
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- Backfill existing users so any non-paid coins are marked as free_coins
UPDATE public.profiles SET free_coins = GREATEST(0, coin_balance - COALESCE(paid_coins, 0)) WHERE free_coins = 0 AND coin_balance > 0;
UPDATE public.users SET free_coins = GREATEST(0, coin_balance - COALESCE(paid_coins, 0)) WHERE free_coins = 0 AND coin_balance > 0;

-- ============================================================================
-- Permissions & Row Level Security (RLS)
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bet_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_bets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_comments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public events access" ON public.events;
CREATE POLICY "Public events access" ON public.events
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public notifications access" ON public.notifications;
CREATE POLICY "Public notifications access" ON public.notifications
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public game_rooms access" ON public.game_rooms;
CREATE POLICY "Public game_rooms access" ON public.game_rooms
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public room_posts access" ON public.room_posts;
CREATE POLICY "Public room_posts access" ON public.room_posts
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public room_comments access" ON public.room_comments;
CREATE POLICY "Public room_comments access" ON public.room_comments
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public users access" ON public.users;
CREATE POLICY "Public users access" ON public.users
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public profiles access" ON public.profiles;
CREATE POLICY "Public profiles access" ON public.profiles
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public payment_requests access" ON public.payment_requests;
CREATE POLICY "Public payment_requests access" ON public.payment_requests
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public bets read" ON public.bets;
CREATE POLICY "Public bets read" ON public.bets
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public bets insert" ON public.bets;
CREATE POLICY "Public bets insert" ON public.bets
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public bets update" ON public.bets;
CREATE POLICY "Public bets update" ON public.bets
  FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public bet_comments access" ON public.bet_comments;
CREATE POLICY "Public bet_comments access" ON public.bet_comments
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public user_bets access" ON public.user_bets;
CREATE POLICY "Public user_bets access" ON public.user_bets
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public transactions access" ON public.transactions;
CREATE POLICY "Public transactions access" ON public.transactions
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public community_posts access" ON public.community_posts;
CREATE POLICY "Public community_posts access" ON public.community_posts
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- ============================================================================
-- Seed Initial Data (Idempotent)
-- ============================================================================
INSERT INTO public.bets (id, title, game, type, status, creator, starts_at, description, min_bet, max_bet, participants, opt_a_label, opt_a_pool, opt_a_backers, opt_b_label, opt_b_pool, opt_b_backers)
VALUES
  ('bet-101', 'VCT Americas: Sentinels vs Cloud9', 'valorant', 'pool', 'live', 'VCT_Insider', 'LIVE NOW', 'Best of 3 map series. Community pool settles automatically on final map win.', 100, 2500, 142, 'Sentinels', 18400, 89, 'Cloud9', 11200, 53),
  ('bet-102', 'CS2 Faceit Level 10 — 5v5 Mirage Wager', 'cs2', 'wager', 'open', 'Kaos_AWP', 'Starts in 8m', 'Open 5v5 squad wager. Captain vs Captain draft. Anti-cheat required.', 100, 1000, 18, 'Team Kaos', 4200, 10, 'Challenger Stack', 3600, 8),
  ('bet-103', 'LCK Showdown: T1 vs Gen.G', 'lol', 'upcoming', 'upcoming', 'RiftOracle', 'Starts in 45m', 'Bo5 Grand Finals rematch. First Baron & series winner predictions open.', 100, 5000, 316, 'T1', 42500, 184, 'Gen.G', 36900, 132),
  ('bet-104', 'Rocket League 2v2 SSL Showmatch', 'rocket-league', 'wager', 'live', 'BoostGod', 'LIVE • Game 3/5', 'High-flying aerial 2v2 showdown. Winner takes 95% of community & player pool.', 100, 1500, 64, 'FlipReset Duo', 6400, 37, 'DemoKings', 4900, 27)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.bet_comments (id, bet_id, author, text)
VALUES
  ('c1', 'bet-101', 'NeonSamurai', 'TenZ is locked in tonight, easy Sentinels 2-0.'),
  ('c2', 'bet-101', 'CypherPulse', 'C9 upset odds are too juicy to pass up!'),
  ('c3', 'bet-102', 'Kaos_AWP', 'Need 2 more riflers on Challenger side, let us run it!')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.community_posts (id, author, avatar, badge, game, message, likes)
VALUES
  ('feed-1', 'NeonSamurai', 'NS', 'High Roller', 'valorant', 'Just dropped 500 Coins on Sentinels! Who else is riding the wave tonight?', 24),
  ('feed-2', 'Kaos_AWP', 'KA', 'Organizer', 'cs2', 'Hosted a fresh 5v5 Mirage wager lobby. Looking for a solid challenger squad — 100 Coin entry.', 18),
  ('feed-3', 'RiftOracle', 'RO', 'Top Analyst', 'lol', 'Gen.G vs T1 odds are almost 50/50 right now. Best value match of the weekend.', 41)
ON CONFLICT (id) DO NOTHING;
