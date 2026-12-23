import React, { useState, useEffect, useCallback } from 'react';
import { EconomyContext } from './useEconomy';
import { supabase } from '../supabaseClient';
import {
  INITIAL_BETS,
  INITIAL_USER_BETS,
  INITIAL_TRANSACTIONS,
  INITIAL_COMMUNITY_FEED,
  INITIAL_EVENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_GAME_ROOMS,
  SUPPORTED_GAMES,
} from '../data/seedData';

const loadStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const getPlayerId = () => {
  let id = localStorage.getItem('cb_player_id');
  if (!id) {
    id = `player-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem('cb_player_id', id);
  }
  return id;
};

const formatRelativeTime = (isoString) => {
  if (!isoString) return 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
};

const mapBetRow = (row, comments = []) => ({
  id: row.id,
  title: row.title,
  game: row.game,
  type: row.type,
  status: row.status,
  creator: row.creator,
  creatorId: row.creator_id || '',
  managers: Array.isArray(row.managers) ? row.managers : [],
  startsAt: row.starts_at,
  description: row.description,
  minBet: row.min_bet,
  maxBet: row.max_bet,
  participants: row.participants,
  liveUrl: row.live_url || '',
  winnerOptionId: row.winner_option_id || null,
  options: [
    { id: row.opt_a_id || 'opt-a', label: row.opt_a_label, pool: row.opt_a_pool, backers: row.opt_a_backers },
    { id: row.opt_b_id || 'opt-b', label: row.opt_b_label, pool: row.opt_b_pool, backers: row.opt_b_backers },
  ],
  comments: comments
    .filter((c) => c.bet_id === row.id)
    .map((c) => ({
      id: c.id,
      author: c.author,
      text: c.text,
      isHidden: Boolean(c.is_hidden),
      time: formatRelativeTime(c.created_at),
    })),
});

export const EconomyProvider = ({ children }) => {
  const [playerId, setPlayerId] = useState(getPlayerId);
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('cb_logged_in') === 'true');

  const [coinBalance, setCoinBalance] = useState(() => {
    if (localStorage.getItem('cb_logged_in') !== 'true') return 0;
    const saved = localStorage.getItem('cb_coin_balance');
    return saved !== null ? parseInt(saved, 10) : 0;
  });
  const [freeCoins, setFreeCoins] = useState(0);
  const [paidCoins, setPaidCoins] = useState(0);

  const [lastDelta, setLastDelta] = useState(null);

  const [profile, setProfile] = useState(() =>
    loadStorage('cb_profile', {
      name: 'Player_One',
      email: '',
      avatarUrl: '',
      role: 'user', // 'user' | 'admin'
      banned: false,
      tier: 'Pro Tier',
      bio: 'Competitive tactician & community bettor.',
      favoriteGame: 'valorant',
    })
  );

  const [allProfiles, setAllProfiles] = useState(() =>
    loadStorage('cb_all_profiles', []).filter(
      (u) => u.id !== 'player-one' && u.id !== 'admin-demo' && u.email !== 'player@coinbattle.gg' && u.email !== 'admin@coinbattle.gg'
    )
  );

  const [paymentRequests, setPaymentRequests] = useState(() =>
    loadStorage('cb_payment_requests', []).filter((r) => r.id !== 'pay-demo-1')
  );

  const [bets, setBets] = useState(() => loadStorage('cb_bets', INITIAL_BETS));
  const [userBets, setUserBets] = useState(() => loadStorage('cb_user_bets', INITIAL_USER_BETS));
  const [transactions, setTransactions] = useState(() =>
    loadStorage('cb_transactions', INITIAL_TRANSACTIONS)
  );
  const [communityFeed, setCommunityFeed] = useState(() =>
    loadStorage('cb_community_feed', INITIAL_COMMUNITY_FEED)
  );
  const [events, setEvents] = useState(() => loadStorage('cb_events', INITIAL_EVENTS));
  const [notifications, setNotifications] = useState(() =>
    loadStorage('cb_notifications', INITIAL_NOTIFICATIONS)
  );
  const [readNotificationIds, setReadNotificationIds] = useState(() =>
    loadStorage('cb_read_notifs', [])
  );
  const [gameRooms, setGameRooms] = useState(() =>
    loadStorage('cb_game_rooms', INITIAL_GAME_ROOMS)
  );
  const [games, setGames] = useState(() => loadStorage('cb_games', SUPPORTED_GAMES));
  const [lastDailyClaim, setLastDailyClaim] = useState(() =>
    localStorage.getItem('cb_daily_claim') || null
  );
  const [toasts, setToasts] = useState([]);
  const [authPrompt, setAuthPrompt] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Sync from Supabase on mount
  useEffect(() => {
    if (!supabase) return;

    let cancelled = false;

    const applyAuthUser = async (authUser) => {
      if (!authUser || cancelled) return;
      const uid = authUser.id;
      const meta = authUser.user_metadata || {};
      const metaName =
        meta.full_name ||
        meta.name ||
        meta.user_name ||
        meta.preferred_username ||
        authUser.email?.split('@')[0] ||
        'Player_One';
      const metaAvatar = meta.avatar_url || meta.picture || '';
      const cleanEmail = (authUser.email || '').toLowerCase();

      setPlayerId(uid);
      localStorage.setItem('cb_player_id', uid);
      setIsLoggedIn(true);
      localStorage.setItem('cb_logged_in', 'true');

      const [{ data: profileRow, error: profileErr }, { data: userById }, { data: userByEmail }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
        supabase.from('users').select('*').eq('id', uid).maybeSingle(),
        cleanEmail ? supabase.from('users').select('*').eq('email', cleanEmail).maybeSingle() : Promise.resolve({ data: null }),
      ]);
      const userRow = userById || userByEmail;

      if (cancelled) return;

      if (!profileErr && profileRow) {
        const resolvedRole = userRow?.role === 'admin' || profileRow.role === 'admin' ? 'admin' : 'user';
        const refCode = profileRow.referral_code || userRow?.referral_code || `CB-${uid.slice(0, 6).toUpperCase()}`;
        setProfile({
          name: profileRow.name || metaName,
          email: profileRow.email || cleanEmail,
          avatarUrl: metaAvatar,
          role: resolvedRole,
          banned: Boolean(profileRow.banned),
          tier: resolvedRole === 'admin' ? 'Arena Admin' : profileRow.tier || 'Contender',
          bio: profileRow.bio || 'Competitive tactician & community bettor.',
          favoriteGame: profileRow.favorite_game || 'valorant',
          referralCode: refCode,
          referredBy: profileRow.referred_by || userRow?.referred_by || null,
        });
        if (!profileRow.referral_code) {
          supabase.from('profiles').update({ referral_code: refCode }).eq('id', uid);
        }
        if (typeof profileRow.coin_balance === 'number') {
          setCoinBalance(profileRow.coin_balance);
          setFreeCoins(typeof profileRow.free_coins === 'number' ? profileRow.free_coins : profileRow.coin_balance);
          setPaidCoins(typeof profileRow.paid_coins === 'number' ? profileRow.paid_coins : 0);
        }
        if (profileRow.last_daily_claim) {
          setLastDailyClaim(profileRow.last_daily_claim);
        }
      } else {
        const resolvedRole = userRow?.role === 'admin' ? 'admin' : 'user';
        const isBrandNew = !userRow;
        const initialBal = isBrandNew ? 80 : typeof userRow?.coin_balance === 'number' ? userRow.coin_balance : 0;
        const initialClaim = isBrandNew ? 'claimed' : null;
        const refCode = userRow?.referral_code || `CB-${uid.slice(0, 6).toUpperCase()}`;
        setCoinBalance(initialBal);
        if (initialClaim) {
          setLastDailyClaim(initialClaim);
          localStorage.setItem('cb_daily_claim', initialClaim);
        }
        setProfile({
          name: metaName,
          email: cleanEmail,
          avatarUrl: metaAvatar,
          role: resolvedRole,
          banned: false,
          tier: resolvedRole === 'admin' ? 'Arena Admin' : 'Contender',
          bio: 'Competitive tactician & community bettor.',
          favoriteGame: 'valorant',
          referralCode: refCode,
          referredBy: userRow?.referred_by || null,
        });
        await supabase.from('profiles').upsert({
          id: uid,
          name: metaName,
          email: cleanEmail,
          role: resolvedRole,
          banned: false,
          tier: resolvedRole === 'admin' ? 'Arena Admin' : 'Contender',
          bio: 'Competitive tactician & community bettor.',
          favorite_game: 'valorant',
          coin_balance: initialBal,
          last_daily_claim: initialClaim,
          referral_code: refCode,
        });
        if (!userRow) {
          await supabase.from('users').upsert({
            id: uid,
            email: cleanEmail,
            username: metaName,
            role: resolvedRole,
            status: 'active',
            coin_balance: 80,
            referral_code: refCode,
          });
          recordTransaction('bonus', 'Welcome 80 Cron Coins (Auto)', 80, uid);
        }
      }
    };

    const hydrateFromSupabase = async () => {
      try {
        // Check URL for OAuth redirect errors
        const urlParams = new URLSearchParams(window.location.search);
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
        const oauthErr =
          urlParams.get('error_description') ||
          hashParams.get('error_description') ||
          urlParams.get('error') ||
          hashParams.get('error');
        if (oauthErr && !cancelled) {
          const decoded = decodeURIComponent(oauthErr.replace(/\+/g, ' '));
          setAuthError(decoded);
          pushToast({ type: 'error', title: 'Sign-In Failed', message: decoded });
        }

        // Load active session (handles OAuth redirect)
        const { data: sessionData, error: sessionErr } = await supabase.auth.getSession();
        if (sessionErr && !cancelled) {
          setAuthError(sessionErr.message);
        }
        const activeUser = sessionData?.session?.user || null;
        const activeId = activeUser?.id || playerId;

        if (activeUser) {
          await applyAuthUser(activeUser);
        } else {
          // Load existing anonymous/local profile if present
          const { data: profileRow, error: profileErr } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', activeId)
            .maybeSingle();

          if (!profileErr && profileRow && !cancelled) {
            setProfile((prev) => ({
              ...prev,
              name: profileRow.name,
              email: profileRow.email || '',
              role: profileRow.role || 'user',
              banned: Boolean(profileRow.banned),
              tier: profileRow.tier,
              bio: profileRow.bio,
              favoriteGame: profileRow.favorite_game || 'valorant',
            }));
            setCoinBalance(profileRow.coin_balance);
            if (profileRow.last_daily_claim) {
              setLastDailyClaim(profileRow.last_daily_claim);
            }
          }
        }

        // 2. All Profiles (for Admin Portal, only real users with email or admin role)
        const { data: allProfRows } = await supabase
          .from('profiles')
          .select('*')
          .neq('email', '')
          .order('coin_balance', { ascending: false });
        if (allProfRows && !cancelled) {
          setAllProfiles(
            allProfRows.map((p) => {
              const paid = typeof p.paid_coins === 'number' ? p.paid_coins : 0;
              const bal = typeof p.coin_balance === 'number' ? p.coin_balance : 0;
              const free =
                typeof p.free_coins === 'number' && p.free_coins + paid === bal
                  ? p.free_coins
                  : Math.max(0, bal - paid);
              return { ...p, free_coins: free, paid_coins: paid, coin_balance: bal };
            })
          );
        }

        // 2b. Custom Games
        const { data: gameRows } = await supabase.from('games').select('*').order('created_at', { ascending: true });
        if (gameRows && gameRows.length > 0 && !cancelled) {
          const existingIds = new Set(SUPPORTED_GAMES.map((g) => g.id));
          const merged = [
            ...SUPPORTED_GAMES,
            ...gameRows.filter((g) => !existingIds.has(g.id)),
          ];
          setGames(merged);
        }

        // 3. Payment Requests (for Store & Admin Portal)
        const { data: payRows } = await supabase
          .from('payment_requests')
          .select('*')
          .order('created_at', { ascending: false });
        if (payRows && !cancelled) {
          setPaymentRequests(
            payRows.map((r) => ({
              id: r.id,
              playerId: r.player_id,
              playerName: r.player_name,
              packageName: r.package_name,
              coinAmount: r.coin_amount,
              priceLabel: r.price_label,
              referenceCode: r.reference_code,
              senderBank: r.sender_bank,
              receiptName: r.receipt_name,
              receiptData: r.receipt_data,
              note: r.note,
              status: r.status,
              createdAt: formatRelativeTime(r.created_at),
            }))
          );
        }

        // 4. Bets & Comments
        const [{ data: betRows, error: betsErr }, { data: commentRows }] = await Promise.all([
          supabase.from('bets').select('*').order('created_at', { ascending: false }),
          supabase.from('bet_comments').select('*').order('created_at', { ascending: false }),
        ]);

        if (!betsErr && betRows && betRows.length > 0 && !cancelled) {
          setBets(betRows.map((r) => mapBetRow(r, commentRows || [])));
        }

        // 5. User Bets
        const { data: ubRows, error: ubErr } = await supabase
          .from('user_bets')
          .select('*')
          .eq('player_id', activeId)
          .order('created_at', { ascending: false });

        if (!ubErr && ubRows && ubRows.length > 0 && !cancelled) {
          setUserBets(
            ubRows.map((r) => ({
              id: r.id,
              betId: r.bet_id,
              title: r.title,
              game: r.game,
              optionId: r.option_id,
              optionLabel: r.option_label,
              stake: r.stake,
              potentialPayout: r.potential_payout,
              status: r.status,
              placedAt: formatRelativeTime(r.created_at),
            }))
          );
        }

        // 6. Transactions
        const { data: txRows, error: txErr } = await supabase
          .from('transactions')
          .select('*')
          .eq('player_id', activeId)
          .order('created_at', { ascending: false })
          .limit(30);

        if (!txErr && txRows && txRows.length > 0 && !cancelled) {
          setTransactions(
            txRows.map((r) => ({
              id: r.id,
              type: r.type,
              label: r.label,
              amount: r.amount,
              time: formatRelativeTime(r.created_at),
            }))
          );
        }

        // 7. Community Posts
        const { data: postRows, error: postErr } = await supabase
          .from('community_posts')
          .select('*')
          .order('created_at', { ascending: false });

        if (!postErr && postRows && postRows.length > 0 && !cancelled) {
          setCommunityFeed(
            postRows.map((r) => ({
              id: r.id,
              author: r.author,
              avatar: r.avatar,
              badge: r.badge,
              game: r.game,
              message: r.message,
              likes: r.likes,
              liked: false,
              time: formatRelativeTime(r.created_at),
            }))
          );
        }
      } catch (err) {
        console.warn('Supabase sync skipped (using local fallback):', err.message);
      }
    };

    hydrateFromSupabase();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (cancelled) return;
      if (event === 'SIGNED_IN' && session?.user) {
        await applyAuthUser(session.user);
      } else if (event === 'SIGNED_OUT') {
        setIsLoggedIn(false);
        localStorage.setItem('cb_logged_in', 'false');
        setCoinBalance(0);
        localStorage.setItem('cb_coin_balance', '0');
        setProfile((prev) => ({ ...prev, role: 'user', avatarUrl: '' }));
      }
    });

    return () => {
      cancelled = true;
      authListener?.subscription?.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    localStorage.setItem('cb_coin_balance', coinBalance.toString());
  }, [coinBalance]);

  useEffect(() => {
    localStorage.setItem('cb_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('cb_all_profiles', JSON.stringify(allProfiles));
  }, [allProfiles]);

  useEffect(() => {
    localStorage.setItem('cb_payment_requests', JSON.stringify(paymentRequests));
  }, [paymentRequests]);

  useEffect(() => {
    localStorage.setItem('cb_bets', JSON.stringify(bets));
  }, [bets]);

  useEffect(() => {
    localStorage.setItem('cb_user_bets', JSON.stringify(userBets));
  }, [userBets]);

  useEffect(() => {
    localStorage.setItem('cb_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('cb_community_feed', JSON.stringify(communityFeed));
  }, [communityFeed]);

  useEffect(() => {
    localStorage.setItem('cb_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('cb_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('cb_read_notifs', JSON.stringify(readNotificationIds));
  }, [readNotificationIds]);

  useEffect(() => {
    localStorage.setItem('cb_game_rooms', JSON.stringify(gameRooms));
  }, [gameRooms]);

  useEffect(() => {
    localStorage.setItem('cb_games', JSON.stringify(games));
  }, [games]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type: 'info', ...toast }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const requireAuth = useCallback(
    (actionLabel = 'post or interact') => {
      if (isLoggedIn) return true;
      setAuthPrompt({ actionLabel });
      return false;
    },
    [isLoggedIn]
  );

  const requestConfirm = useCallback(({ title = 'Are you sure you want to confirm?', message, confirmLabel = 'Yes, Confirm', tone = 'default', onConfirm }) => {
    setConfirmState({ title, message, confirmLabel, tone, onConfirm });
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmState(null);
  }, []);

  const isEntityHost = useCallback(
    (entity) => {
      if (!isLoggedIn || !entity) return false;
      if (entity.creatorId && entity.creatorId === playerId) return true;
      const hostName = entity.creator || entity.organizer || entity.author || entity.createdBy;
      return Boolean(hostName && profile.name && hostName === profile.name);
    },
    [isLoggedIn, playerId, profile.name]
  );

  const canManageEntity = useCallback(
    (entity) => {
      if (!isLoggedIn || !entity) return false;
      if (isEntityHost(entity)) return true;
      const mgrs = Array.isArray(entity.managers) ? entity.managers : [];
      if (mgrs.includes(playerId)) return true;
      if (profile.referralCode && mgrs.includes(profile.referralCode.toUpperCase())) return true;
      if (profile.name && mgrs.includes(profile.name)) return true;
      return false;
    },
    [isEntityHost, isLoggedIn, playerId, profile.name, profile.referralCode]
  );

  const canAdminOrManageEntity = useCallback(
    (entity) => (isLoggedIn && profile.role === 'admin') || canManageEntity(entity),
    [canManageEntity, isLoggedIn, profile.role]
  );

  const syncBalanceToSupabase = useCallback(
    (nextBalance, extra = {}) => {
      if (!supabase) return;
      supabase
        .from('profiles')
        .upsert({
          id: playerId,
          name: profile.name,
          email: profile.email || '',
          role: profile.role || 'user',
          banned: Boolean(profile.banned),
          tier: profile.tier,
          bio: profile.bio,
          favorite_game: profile.favoriteGame || 'valorant',
          coin_balance: nextBalance,
          updated_at: new Date().toISOString(),
          ...extra,
        })
        .then(({ error }) => {
          if (error) console.warn('Supabase profile sync error:', error.message);
        });
    },
    [playerId, profile]
  );

  const recordTransaction = useCallback(
    (type, label, amount, targetPlayerId = playerId) => {
      const txId = `tx-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      if (targetPlayerId === playerId) {
        setTransactions((prev) => [
          {
            id: txId,
            type,
            label,
            amount,
            time: 'Just now',
          },
          ...prev.slice(0, 29),
        ]);
      }

      if (supabase) {
        supabase
          .from('transactions')
          .insert({
            id: txId,
            player_id: targetPlayerId,
            type,
            label,
            amount,
          })
          .then(({ error }) => {
            if (error) console.warn('Supabase transaction insert error:', error.message);
          });
      }
    },
    [playerId]
  );

  const triggerDelta = useCallback((amount) => {
    const key = Date.now();
    setLastDelta({ amount, key });
    setTimeout(() => {
      setLastDelta((curr) => (curr && curr.key === key ? null : curr));
    }, 2000);
  }, []);

  // Auth Actions (Supabase Auth; admin role is only granted via Supabase profiles.role)
  const loginUser = useCallback(
    async ({ email, password }) => {
      const cleanEmail = email.trim().toLowerCase();

      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) {
          pushToast({ type: 'error', title: 'Login Failed', message: error.message });
          return { ok: false, error: error.message };
        }
        if (data?.user) {
          setPlayerId(data.user.id);
          localStorage.setItem('cb_player_id', data.user.id);
          const { data: prof } = await supabase.from('profiles').select('*').eq('id', data.user.id).maybeSingle();
          const role = prof?.role === 'admin' ? 'admin' : 'user';
          setProfile({
            name: prof?.name || cleanEmail.split('@')[0],
            email: cleanEmail,
            role,
            banned: Boolean(prof?.banned),
            tier: prof?.tier || 'Pro Tier',
            bio: prof?.bio || 'Competitive tactician & community bettor.',
            favoriteGame: prof?.favorite_game || 'valorant',
          });
          if (typeof prof?.coin_balance === 'number') {
            setCoinBalance(prof.coin_balance);
          }
          setIsLoggedIn(true);
          localStorage.setItem('cb_logged_in', 'true');
          pushToast({ type: 'success', title: 'Welcome Back!', message: `Signed in as ${prof?.name || cleanEmail}` });
          return { ok: true };
        }
      }

      // Local fallback only when Supabase client is not configured (never grants admin)
      const nextName = cleanEmail.split('@')[0] || 'Player_One';
      setProfile((prev) => ({
        ...prev,
        name: nextName,
        email: cleanEmail,
        role: 'user',
      }));
      setIsLoggedIn(true);
      localStorage.setItem('cb_logged_in', 'true');
      pushToast({ type: 'success', title: 'Signed In', message: `Logged in as ${nextName}` });
      return { ok: true };
    },
    [pushToast]
  );

  // Dedicated Admin Portal login: login-only, verifies role === 'admin' in Supabase
  const loginAdmin = useCallback(
    async ({ email, password }) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!supabase) {
        pushToast({
          type: 'error',
          title: 'Supabase Required',
          message: 'Admin login requires an active Supabase connection.',
        });
        return { ok: false, error: 'Supabase not configured.' };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error || !data?.user) {
        const msg = error?.message || 'Invalid admin credentials.';
        pushToast({ type: 'error', title: 'Admin Login Failed', message: msg });
        return { ok: false, error: msg };
      }

      const [{ data: prof, error: profErr }, { data: userRow }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', data.user.id).maybeSingle(),
        supabase.from('users').select('*').eq('id', data.user.id).maybeSingle(),
      ]);

      const resolvedRole = userRow?.role === 'admin' || prof?.role === 'admin' ? 'admin' : 'user';
      const resolvedStatus = userRow?.status || prof?.status || 'active';

      if ((profErr && !userRow) || resolvedRole !== 'admin' || resolvedStatus !== 'active') {
        await supabase.auth.signOut().catch(() => {});
        const msg =
          resolvedStatus !== 'active'
            ? `Admin account status is "${resolvedStatus}".`
            : 'Access denied: this account does not have admin role in Supabase.';
        pushToast({ type: 'error', title: 'Not Authorized', message: msg });
        return { ok: false, error: msg };
      }

      setPlayerId(data.user.id);
      localStorage.setItem('cb_player_id', data.user.id);
      setProfile({
        name: prof?.name || userRow?.username || cleanEmail.split('@')[0],
        email: cleanEmail,
        role: 'admin',
        status: resolvedStatus,
        banned: Boolean(prof?.banned),
        tier: prof?.tier || 'Arena Admin',
        bio: prof?.bio || 'Coin Battle Administrator',
        favoriteGame: prof?.favorite_game || 'valorant',
      });
      const resolvedBalance = prof?.coin_balance ?? userRow?.coin_balance;
      if (typeof resolvedBalance === 'number') {
        setCoinBalance(resolvedBalance);
      }
      setIsLoggedIn(true);
      localStorage.setItem('cb_logged_in', 'true');
      pushToast({
        type: 'success',
        title: 'Admin Authenticated',
        message: `Welcome back, ${prof?.name || userRow?.username || cleanEmail}`,
      });
      return { ok: true };
    },
    [pushToast]
  );

  const loginWithOAuth = useCallback(
    async (provider) => {
      setAuthError('');
      if (!supabase) {
        const msg = 'Supabase is not configured. Check your environment variables.';
        setAuthError(msg);
        pushToast({ type: 'error', title: 'Auth Unavailable', message: msg });
        return { ok: false, error: msg };
      }

      setAuthLoading(true);
      try {
        const { error } = await supabase.auth.signInWithOAuth({
          provider,
          options: { redirectTo: `${window.location.origin}/dashboard` },
        });
        if (error) {
          setAuthError(error.message);
          pushToast({ type: 'error', title: 'OAuth Sign-In Failed', message: error.message });
          return { ok: false, error: error.message };
        }
        return { ok: true };
      } catch (err) {
        const msg = err?.message || 'Unexpected OAuth error.';
        setAuthError(msg);
        pushToast({ type: 'error', title: 'OAuth Sign-In Failed', message: msg });
        return { ok: false, error: msg };
      } finally {
        setAuthLoading(false);
      }
    },
    [pushToast]
  );

  const signupUser = useCallback(
    async ({ username, email, password }) => {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = username.trim() || cleanEmail.split('@')[0];

      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { username: cleanName } },
        });
        if (error) {
          pushToast({ type: 'error', title: 'Sign Up Failed', message: error.message });
          return { ok: false, error: error.message };
        }
        if (data?.user) {
          const uid = data.user.id;
          setPlayerId(uid);
          localStorage.setItem('cb_player_id', uid);
          await supabase.from('profiles').upsert({
            id: uid,
            email: cleanEmail,
            name: cleanName,
            role: 'user',
            banned: false,
            tier: 'Contender',
            bio: 'Competitive tactician & community bettor.',
            coin_balance: 1250,
          });
        }
      }

      setProfile((prev) => ({
        ...prev,
        name: cleanName,
        email: cleanEmail,
        role: 'user',
        tier: 'Contender',
      }));
      setIsLoggedIn(true);
      localStorage.setItem('cb_logged_in', 'true');
      pushToast({
        type: 'success',
        title: 'Account Created!',
        message: `Welcome to Coin Battle, ${cleanName}.`,
      });
      return { ok: true };
    },
    [pushToast]
  );

  const logoutUser = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setIsLoggedIn(false);
    localStorage.setItem('cb_logged_in', 'false');
    setCoinBalance(0);
    localStorage.setItem('cb_coin_balance', '0');
    setProfile((prev) => ({ ...prev, role: 'user', avatarUrl: '' }));
    pushToast({ type: 'info', title: 'Signed Out', message: 'You have been logged out.' });
  }, [pushToast]);

  const addCoins = useCallback(
    (amount, label = 'Coin Deposit', type = 'deposit') => {
      if (amount <= 0) return;
      setCoinBalance((prev) => {
        const next = prev + amount;
        syncBalanceToSupabase(next);
        return next;
      });
      triggerDelta(amount);
      recordTransaction(type, label, amount);
    },
    [recordTransaction, syncBalanceToSupabase, triggerDelta]
  );

  const deductCoins = useCallback(
    (amount, label = 'Match Entry', type = 'bet_placed') => {
      if (amount <= 0) return false;
      let success = false;
      setCoinBalance((prev) => {
        if (prev >= amount) {
          success = true;
          const next = prev - amount;
          syncBalanceToSupabase(next);
          return next;
        }
        return prev;
      });
      if (success) {
        triggerDelta(-amount);
        recordTransaction(type, label, -amount);
      }
      return success;
    },
    [recordTransaction, syncBalanceToSupabase, triggerDelta]
  );

  // Bank Transfer Coin Purchase Request -> Status: "waiting for payment verification"
  const submitPaymentRequest = useCallback(
    ({ packageName, coinAmount, priceLabel, referenceCode, senderBank, receiptName, receiptData, note }) => {
      if (!requireAuth('submit a coin purchase')) return null;
      const reqId = `pay-${Date.now()}`;
      const newReq = {
        id: reqId,
        playerId,
        playerName: profile.name,
        packageName,
        coinAmount,
        priceLabel,
        referenceCode,
        senderBank: senderBank.trim(),
        receiptName,
        receiptData,
        note: note?.trim() || '',
        status: 'waiting for payment verification',
        createdAt: 'Just now',
      };

      setPaymentRequests((prev) => [newReq, ...prev]);

      if (supabase) {
        supabase
          .from('payment_requests')
          .insert({
            id: reqId,
            player_id: playerId,
            player_name: profile.name,
            package_name: packageName,
            coin_amount: coinAmount,
            price_label: priceLabel,
            reference_code: referenceCode,
            sender_bank: senderBank.trim(),
            receipt_name: receiptName,
            receipt_data: receiptData || '',
            note: note?.trim() || '',
            status: 'waiting for payment verification',
          })
          .then(({ error }) => {
            if (error) console.warn('Supabase payment_requests insert error:', error.message);
          });
      }

      pushToast({
        type: 'info',
        title: 'Receipt Submitted',
        message: 'Status: Waiting for payment verification by an Admin.',
      });
      return newReq;
    },
    [playerId, profile.name, pushToast]
  );

  // Admin verifies or rejects a bank transfer receipt
  const verifyPaymentRequest = useCallback(
    (requestId, approved) => {
      const target = paymentRequests.find((r) => r.id === requestId);
      if (!target || target.status !== 'waiting for payment verification') return;

      const nextStatus = approved ? 'verified' : 'rejected';
      setPaymentRequests((prev) =>
        prev.map((r) => (r.id === requestId ? { ...r, status: nextStatus } : r))
      );

      if (supabase) {
        supabase
          .from('payment_requests')
          .update({ status: nextStatus })
          .eq('id', requestId)
          .then(({ error }) => {
            if (error) console.warn('Supabase payment verify error:', error.message);
          });
      }

      if (approved) {
        // Credit PAID coins to target player (cannot be reset by admin)
        if (target.playerId === playerId) {
          setPaidCoins((prev) => prev + target.coinAmount);
          addCoins(target.coinAmount, `Bank Deposit Verified (${target.referenceCode})`, 'deposit');
        }
        setAllProfiles((prev) =>
          prev.map((p) =>
            p.id === target.playerId
              ? {
                  ...p,
                  paid_coins: (p.paid_coins || 0) + target.coinAmount,
                  coin_balance: (p.coin_balance || 0) + target.coinAmount,
                }
              : p
          )
        );
        if (target.playerId !== playerId) {
          recordTransaction('deposit', `Bank Deposit Verified (${target.referenceCode})`, target.coinAmount, target.playerId);
        }
        if (supabase) {
          supabase
            .from('profiles')
            .select('coin_balance, paid_coins')
            .eq('id', target.playerId)
            .maybeSingle()
            .then(({ data }) => {
              if (data) {
                const nextBal = (data.coin_balance || 0) + target.coinAmount;
                const nextPaid = (data.paid_coins || 0) + target.coinAmount;
                supabase.from('profiles').update({ coin_balance: nextBal, paid_coins: nextPaid }).eq('id', target.playerId);
                supabase.from('users').update({ coin_balance: nextBal, paid_coins: nextPaid }).eq('id', target.playerId);
              }
            });
        }
        pushToast({
          type: 'success',
          title: 'Payment Verified!',
          message: `Credited +${target.coinAmount.toLocaleString()} Paid Cron Coins to ${target.playerName}.`,
        });
      } else {
        pushToast({
          type: 'warning',
          title: 'Payment Rejected',
          message: `Request ${target.referenceCode} marked as rejected.`,
        });
      }
    },
    [addCoins, paymentRequests, playerId, pushToast, recordTransaction]
  );

  // Admin: settle a match in the Arena
  const adminSettleBet = useCallback(
    (betId, winningOptionId) => {
      const targetBet = bets.find((b) => b.id === betId);
      if (!targetBet) return;

      setBets((prev) =>
        prev.map((b) => (b.id === betId ? { ...b, status: 'settled', winnerOptionId: winningOptionId } : b))
      );

      if (supabase) {
        supabase
          .from('bets')
          .update({ status: 'settled', winner_option_id: winningOptionId })
          .eq('id', betId)
          .then(({ error }) => {
            if (error) console.warn('Supabase adminSettleBet error:', error.message);
          });
      }

      // Auto-settle any active userBets on this match
      userBets.forEach((ub) => {
        if (ub.betId === betId && ub.status === 'active') {
          const didWin = ub.optionId === winningOptionId;
          setUserBets((prev) =>
            prev.map((item) => (item.id === ub.id ? { ...item, status: didWin ? 'won' : 'lost' } : item))
          );
          if (didWin) {
            addCoins(ub.potentialPayout, `Won bet: ${ub.optionLabel} (${ub.title})`, 'bet_won');
          }
        }
      });

      const winLabel = targetBet.options.find((o) => o.id === winningOptionId)?.label || 'Void';
      pushToast({
        type: 'success',
        title: 'Match Settled',
        message: `"${targetBet.title}" settled — Winner: ${winLabel}.`,
      });
    },
    [addCoins, bets, pushToast, userBets]
  );

  // Admin: adjust player free coins (any custom amount)
  const adminAdjustCoins = useCallback(
    (targetId, delta) => {
      const amount = Number(delta) || 0;
      if (amount === 0) return;
      setAllProfiles((prev) =>
        prev.map((p) => {
          if (p.id !== targetId) return p;
          const paid = p.paid_coins || 0;
          const currFree = typeof p.free_coins === 'number' && p.free_coins + paid === p.coin_balance ? p.free_coins : Math.max(0, (p.coin_balance || 0) - paid);
          const nextFree = Math.max(0, currFree + amount);
          const nextBal = nextFree + paid;
          if (supabase) {
            supabase
              .from('profiles')
              .update({ free_coins: nextFree, coin_balance: nextBal })
              .eq('id', targetId)
              .then(({ error }) => {
                if (error) supabase.from('profiles').update({ coin_balance: nextBal }).eq('id', targetId);
              });
            supabase
              .from('users')
              .update({ free_coins: nextFree, coin_balance: nextBal })
              .eq('id', targetId)
              .then(({ error }) => {
                if (error) supabase.from('users').update({ coin_balance: nextBal }).eq('id', targetId);
              });
          }
          return { ...p, free_coins: nextFree, paid_coins: paid, coin_balance: nextBal };
        })
      );
      if (targetId === playerId) {
        setFreeCoins((prev) => Math.max(0, prev + amount));
        if (amount > 0) addCoins(amount, 'Admin Free Grant', 'bonus');
      }
      pushToast({ type: 'success', title: 'Free Cron Coins Updated', message: `Granted ${amount > 0 ? `+${amount}` : amount} Free Cron Coins.` });
    },
    [addCoins, playerId, pushToast]
  );

  // Admin: give +80 free Cron Coins to all existing users
  const adminGive80All = useCallback(async () => {
    setAllProfiles((prev) =>
      prev.map((p) => {
        const paid = p.paid_coins || 0;
        const currFree = typeof p.free_coins === 'number' && p.free_coins + paid === p.coin_balance ? p.free_coins : Math.max(0, (p.coin_balance || 0) - paid);
        const nextFree = currFree + 80;
        const nextBal = nextFree + paid;
        if (p.id === playerId) {
          setFreeCoins(nextFree);
          addCoins(80, 'Admin Free 80 Cron Coins', 'bonus');
        }
        if (supabase) {
          supabase
            .from('profiles')
            .update({ free_coins: nextFree, coin_balance: nextBal })
            .eq('id', p.id)
            .then(({ error }) => {
              if (error) supabase.from('profiles').update({ coin_balance: nextBal }).eq('id', p.id);
            });
          supabase
            .from('users')
            .update({ free_coins: nextFree, coin_balance: nextBal })
            .eq('id', p.id)
            .then(({ error }) => {
              if (error) supabase.from('users').update({ coin_balance: nextBal }).eq('id', p.id);
            });
        }
        return { ...p, free_coins: nextFree, paid_coins: paid, coin_balance: nextBal };
      })
    );
    pushToast({ type: 'success', title: '+80 Free Cron Coins Sent', message: 'Granted +80 free Cron Coins to all users.' });
  }, [addCoins, playerId, pushToast]);

  // Admin: reset ONLY free_coins to 0 (paid_coins bought by user are never reset)
  const adminResetFreeCoins = useCallback(
    (targetId) => {
      setAllProfiles((prev) =>
        prev.map((p) => {
          if (p.id !== targetId) return p;
          const keptPaid = p.paid_coins || 0;
          if (supabase) {
            supabase
              .from('profiles')
              .update({ free_coins: 0, coin_balance: keptPaid })
              .eq('id', targetId)
              .then(({ error }) => {
                if (error) supabase.from('profiles').update({ coin_balance: keptPaid }).eq('id', targetId);
              });
            supabase
              .from('users')
              .update({ free_coins: 0, coin_balance: keptPaid })
              .eq('id', targetId)
              .then(({ error }) => {
                if (error) supabase.from('users').update({ coin_balance: keptPaid }).eq('id', targetId);
              });
          }
          return { ...p, free_coins: 0, paid_coins: keptPaid, coin_balance: keptPaid };
        })
      );
      if (targetId === playerId) {
        setFreeCoins(0);
        setCoinBalance(paidCoins);
      }
      pushToast({
        type: 'warning',
        title: 'Free Coins Reset',
        message: 'Free Cron Coins reset to 0. Purchased (paid) Cron Coins were kept intact.',
      });
    },
    [paidCoins, playerId, pushToast]
  );

  const adminResetAllFreeCoins = useCallback(() => {
    setAllProfiles((prev) =>
      prev.map((p) => {
        const keptPaid = p.paid_coins || 0;
        if (p.id === playerId) {
          setFreeCoins(0);
          setCoinBalance(keptPaid);
        }
        if (supabase) {
          supabase
            .from('profiles')
            .update({ free_coins: 0, coin_balance: keptPaid })
            .eq('id', p.id)
            .then(({ error }) => {
              if (error) supabase.from('profiles').update({ coin_balance: keptPaid }).eq('id', p.id);
            });
          supabase
            .from('users')
            .update({ free_coins: 0, coin_balance: keptPaid })
            .eq('id', p.id)
            .then(({ error }) => {
              if (error) supabase.from('users').update({ coin_balance: keptPaid }).eq('id', p.id);
            });
        }
        return { ...p, free_coins: 0, paid_coins: keptPaid, coin_balance: keptPaid };
      })
    );
    pushToast({
      type: 'warning',
      title: 'All Free Coins Reset',
      message: 'All users’ free Cron Coins reset to 0. Purchased (paid) Cron Coins remain untouched.',
    });
  }, [playerId, pushToast]);

  const adminToggleBan = useCallback(
    (targetId) => {
      setAllProfiles((prev) =>
        prev.map((p) => {
          if (p.id !== targetId) return p;
          const nextBanned = !p.banned;
          const nextStatus = nextBanned ? 'banned' : 'active';
          if (supabase) {
            supabase.from('profiles').update({ banned: nextBanned, status: nextStatus }).eq('id', targetId);
            supabase.from('users').update({ status: nextStatus }).eq('id', targetId);
          }
          return { ...p, banned: nextBanned, status: nextStatus };
        })
      );
      pushToast({ type: 'info', title: 'Player Status Updated', message: 'User status updated.' });
    },
    [pushToast]
  );

  const claimDailyBonus = useCallback(() => {
    if (!requireAuth('claim your 80 free Cron Coins')) return false;
    if (lastDailyClaim) {
      pushToast({
        type: 'warning',
        title: 'Already Claimed',
        message: 'Welcome 80 Cron Coins can only be claimed once per registered account.',
      });
      return false;
    }
    const nextBalance = coinBalance + 80;
    const nextFree = freeCoins + 80;
    setCoinBalance(nextBalance);
    setFreeCoins(nextFree);
    setLastDailyClaim('claimed');
    localStorage.setItem('cb_daily_claim', 'claimed');
    triggerDelta(80);
    recordTransaction('bonus', 'Welcome 80 Cron Coins (One-Time)', 80);
    syncBalanceToSupabase(nextBalance, { last_daily_claim: 'claimed', free_coins: nextFree });

    pushToast({
      type: 'success',
      title: '+80 Cron Coins Claimed!',
      message: 'One-time welcome Cron Coins added to your wallet.',
    });
    return true;
  }, [lastDailyClaim, coinBalance, triggerDelta, recordTransaction, syncBalanceToSupabase, pushToast, requireAuth]);

  const canClaimDaily = !lastDailyClaim;

  // Redeem another user's Referral ID (+20 Cron Coins to the redeemer only, strictly 1 time per account)
  const redeemReferralCode = useCallback(
    async (rawCode) => {
      if (!requireAuth('redeem a referral ID')) return { ok: false };
      const cleanCode = (rawCode || '').trim().toUpperCase();
      if (!cleanCode) return { ok: false, error: 'Please enter a referral ID.' };

      if (profile.referredBy) {
        const msg = 'Already claimed (limit 1 referral per account).';
        pushToast({ type: 'warning', title: 'Already claimed', message: msg });
        return { ok: false, error: msg };
      }

      if (supabase) {
        const { data: freshMe } = await supabase
          .from('profiles')
          .select('referred_by')
          .eq('id', playerId)
          .maybeSingle();
        if (freshMe?.referred_by) {
          setProfile((prev) => ({ ...prev, referredBy: freshMe.referred_by }));
          const msg = 'Already claimed (limit 1 referral per account).';
          pushToast({ type: 'warning', title: 'Already claimed', message: msg });
          return { ok: false, error: msg };
        }
      }

      if (profile.referralCode && cleanCode === profile.referralCode.toUpperCase()) {
        const msg = 'You cannot redeem your own referral ID.';
        pushToast({ type: 'error', title: 'Invalid Referral', message: msg });
        return { ok: false, error: msg };
      }

      let referrer = null;
      if (supabase) {
        const { data } = await supabase
          .from('profiles')
          .select('id, name, referral_code')
          .eq('referral_code', cleanCode)
          .maybeSingle();
        referrer = data;
      }
      if (!referrer) {
        referrer = allProfiles.find(
          (p) => (p.referral_code || `CB-${String(p.id).slice(0, 6).toUpperCase()}`).toUpperCase() === cleanCode
        );
      }

      if (!referrer || referrer.id === playerId) {
        const msg = 'Referral ID not found. Make sure it belongs to a registered user.';
        pushToast({ type: 'error', title: 'Invalid Referral ID', message: msg });
        return { ok: false, error: msg };
      }

      // Credit +20 Free Cron Coins ONLY to the user who pasted the referral ID
      const nextBalance = coinBalance + 20;
      const nextFree = freeCoins + 20;
      setCoinBalance(nextBalance);
      setFreeCoins(nextFree);
      triggerDelta(20);
      recordTransaction('bonus', `Referral Bonus (Used ${cleanCode})`, 20);
      setProfile((prev) => ({ ...prev, referredBy: cleanCode }));
      syncBalanceToSupabase(nextBalance, { referred_by: cleanCode, free_coins: nextFree });

      if (supabase) {
        await supabase.from('users').update({ referred_by: cleanCode, coin_balance: nextBalance, free_coins: nextFree }).eq('id', playerId);
      }

      pushToast({
        type: 'success',
        title: '+20 Cron Coins Earned!',
        message: `Referral ID ${cleanCode} applied to your account.`,
      });
      return { ok: true };
    },
    [
      allProfiles,
      coinBalance,
      playerId,
      profile.referralCode,
      profile.referredBy,
      pushToast,
      recordTransaction,
      requireAuth,
      syncBalanceToSupabase,
      triggerDelta,
    ]
  );

  const updateProfile = useCallback(
    (updates) => {
      setProfile((prev) => {
        const next = { ...prev, ...updates };
        if (supabase) {
          supabase
            .from('profiles')
            .upsert({
              id: playerId,
              name: next.name,
              email: next.email || '',
              role: next.role || 'user',
              banned: Boolean(next.banned),
              tier: next.tier,
              bio: next.bio,
              favorite_game: next.favoriteGame || 'valorant',
              coin_balance: coinBalance,
              updated_at: new Date().toISOString(),
            })
            .then(({ error }) => {
              if (error) console.warn('Supabase profile update error:', error.message);
            });
        }
        return next;
      });
      pushToast({
        type: 'success',
        title: 'Profile Updated',
        message: 'Your player identity has been saved.',
      });
    },
    [coinBalance, playerId, pushToast]
  );

  // Organize a new community bet or wager lobby (requires min 100 Cron Coins)
  const createBet = useCallback(
    ({ title, game, type, sideA, sideB, minBet, maxBet, startsAt, description, initialStake, liveUrl = '' }) => {
      if (!requireAuth('organize a bet')) return null;
      if (profile.role !== 'admin' && coinBalance < 100) {
        pushToast({
          type: 'error',
          title: 'Minimum 100 Cron Coins Required',
          message: 'You need at least 100 Cron Coins in your wallet to organize a bet.',
        });
        return null;
      }
      if (Number(minBet) < 100) {
        pushToast({
          type: 'error',
          title: 'Minimum Bet is 100 Cron Coins',
          message: 'Lower bet limit cannot be less than 100 Cron Coins.',
        });
        return null;
      }
      const seedStake = Number(initialStake) || 0;
      if (seedStake > 0 && coinBalance < seedStake) {
        pushToast({
          type: 'error',
          title: 'Insufficient Coins',
          message: `You need ${seedStake} coins to seed this bet.`,
        });
        return null;
      }

      const newBetId = `bet-${Date.now()}`;
      const newStatus = type === 'wager' ? 'open' : 'live';
      const newStartsAt = startsAt || (type === 'wager' ? 'Open Challenge' : 'Starts in 15m');
      const newDesc = description?.trim() || 'Community-organized match wager.';
      const parsedMin = Math.max(100, Number(minBet) || 100);
      const parsedMax = Math.max(parsedMin, Number(maxBet) || 2500);
      const cleanLiveUrl = liveUrl?.trim() || '';

      const newBet = {
        id: newBetId,
        title: title.trim(),
        game,
        type,
        status: newStatus,
        creator: profile.name,
        creatorId: playerId,
        managers: [],
        startsAt: newStartsAt,
        description: newDesc,
        minBet: parsedMin,
        maxBet: parsedMax,
        participants: seedStake > 0 ? 1 : 0,
        liveUrl: cleanLiveUrl,
        options: [
          { id: 'opt-a', label: sideA.trim(), pool: seedStake, backers: seedStake > 0 ? 1 : 0 },
          { id: 'opt-b', label: sideB.trim(), pool: 0, backers: 0 },
        ],
        comments: [],
      };

      if (supabase) {
        supabase
          .from('bets')
          .insert({
            id: newBetId,
            title: newBet.title,
            game,
            type,
            status: newStatus,
            creator: profile.name,
            creator_id: playerId,
            managers: [],
            starts_at: newStartsAt,
            description: newDesc,
            min_bet: parsedMin,
            max_bet: parsedMax,
            participants: newBet.participants,
            live_url: cleanLiveUrl,
            opt_a_id: 'opt-a',
            opt_a_label: sideA.trim(),
            opt_a_pool: seedStake,
            opt_a_backers: seedStake > 0 ? 1 : 0,
            opt_b_id: 'opt-b',
            opt_b_label: sideB.trim(),
            opt_b_pool: 0,
            opt_b_backers: 0,
          })
          .then(({ error }) => {
            if (error) console.warn('Supabase createBet error:', error.message);
          });
      }

      if (seedStake > 0) {
        const nextBalance = coinBalance - seedStake;
        setCoinBalance(nextBalance);
        syncBalanceToSupabase(nextBalance);
        triggerDelta(-seedStake);
        recordTransaction('bet_placed', `Created & backed ${sideA.trim()} (${newBet.title})`, -seedStake);

        const ubId = `ub-${Date.now()}`;
        const potentialPayout = Math.round(seedStake * 1.9);
        setUserBets((prev) => [
          {
            id: ubId,
            betId: newBetId,
            title: newBet.title,
            game,
            optionId: 'opt-a',
            optionLabel: sideA.trim(),
            stake: seedStake,
            potentialPayout,
            status: 'active',
            placedAt: 'Just now',
          },
          ...prev,
        ]);

        if (supabase) {
          supabase
            .from('user_bets')
            .insert({
              id: ubId,
              player_id: playerId,
              bet_id: newBetId,
              title: newBet.title,
              game,
              option_id: 'opt-a',
              option_label: sideA.trim(),
              stake: seedStake,
              potential_payout: potentialPayout,
              status: 'active',
            })
            .then(({ error }) => {
              if (error) console.warn('Supabase user_bets insert error:', error.message);
            });
        }
      }

      setBets((prev) => [newBet, ...prev]);

      const feedId = `feed-${Date.now()}`;
      const feedMsg = `Organized a new ${type === 'wager' ? 'wager lobby' : 'prediction pool'}: "${newBet.title}" (${sideA.trim()} vs ${sideB.trim()})`;
      setCommunityFeed((prev) => [
        {
          id: feedId,
          author: profile.name,
          avatar: profile.name.slice(0, 2).toUpperCase(),
          badge: 'Organizer',
          game,
          message: feedMsg,
          likes: 1,
          liked: true,
          time: 'Just now',
        },
        ...prev,
      ]);

      if (supabase) {
        supabase
          .from('community_posts')
          .insert({
            id: feedId,
            author: profile.name,
            avatar: profile.name.slice(0, 2).toUpperCase(),
            badge: 'Organizer',
            game,
            message: feedMsg,
            likes: 1,
          })
          .then(({ error }) => {
            if (error) console.warn('Supabase community_posts insert error:', error.message);
          });
      }

      pushToast({
        type: 'success',
        title: 'Bet Published!',
        message: `"${newBet.title}" is now live in the Arena.`,
      });
      return newBet;
    },
    [coinBalance, playerId, profile.name, pushToast, recordTransaction, syncBalanceToSupabase, triggerDelta]
  );

  // Place a bet on an existing pool/wager
  const placeBet = useCallback(
    ({ betId, optionId, stake }) => {
      if (!requireAuth('place a bet')) return false;
      const amount = Number(stake);
      const targetBet = bets.find((b) => b.id === betId);
      if (!targetBet) return false;

      const minAllowed = Math.max(100, targetBet.minBet || 100);
      if (amount < minAllowed || amount > targetBet.maxBet) {
        pushToast({
          type: 'error',
          title: 'Invalid Stake',
          message: `Stake must be between ${minAllowed} and ${targetBet.maxBet} Cron Coins.`,
        });
        return false;
      }

      if (coinBalance < amount) {
        pushToast({
          type: 'error',
          title: 'Insufficient Cron Coins',
          message: 'Top up in the Store or claim your Free 80 Cron Coins.',
        });
        return false;
      }

      const chosenOption = targetBet.options.find((o) => o.id === optionId);
      if (!chosenOption) return false;

      const totalPoolAfter = targetBet.options.reduce((sum, o) => sum + o.pool, 0) + amount;
      const optionPoolAfter = chosenOption.pool + amount;
      const multiplier = Math.max(1.15, Number(((totalPoolAfter * 0.95) / optionPoolAfter).toFixed(2)));
      const potentialPayout = Math.round(amount * multiplier);

      const nextBalance = coinBalance - amount;
      setCoinBalance(nextBalance);
      syncBalanceToSupabase(nextBalance);
      triggerDelta(-amount);
      recordTransaction('bet_placed', `Bet on ${chosenOption.label} (${targetBet.title})`, -amount);

      const updatedParticipants = targetBet.participants + 1;
      const isOptA = targetBet.options[0].id === optionId;

      setBets((prev) =>
        prev.map((b) => {
          if (b.id !== betId) return b;
          return {
            ...b,
            participants: updatedParticipants,
            options: b.options.map((o) =>
              o.id === optionId ? { ...o, pool: o.pool + amount, backers: o.backers + 1 } : o
            ),
          };
        })
      );

      if (supabase) {
        const updatePayload = isOptA
          ? {
              participants: updatedParticipants,
              opt_a_pool: targetBet.options[0].pool + amount,
              opt_a_backers: targetBet.options[0].backers + 1,
            }
          : {
              participants: updatedParticipants,
              opt_b_pool: targetBet.options[1].pool + amount,
              opt_b_backers: targetBet.options[1].backers + 1,
            };

        supabase
          .from('bets')
          .update(updatePayload)
          .eq('id', betId)
          .then(({ error }) => {
            if (error) console.warn('Supabase bet update error:', error.message);
          });
      }

      const ubId = `ub-${Date.now()}`;
      setUserBets((prev) => [
        {
          id: ubId,
          betId,
          title: targetBet.title,
          game: targetBet.game,
          optionId,
          optionLabel: chosenOption.label,
          stake: amount,
          potentialPayout,
          status: 'active',
          placedAt: 'Just now',
        },
        ...prev,
      ]);

      if (supabase) {
        supabase
          .from('user_bets')
          .insert({
            id: ubId,
            player_id: playerId,
            bet_id: betId,
            title: targetBet.title,
            game: targetBet.game,
            option_id: optionId,
            option_label: chosenOption.label,
            stake: amount,
            potential_payout: potentialPayout,
            status: 'active',
          })
          .then(({ error }) => {
            if (error) console.warn('Supabase user_bets insert error:', error.message);
          });
      }

      pushToast({
        type: 'success',
        title: 'Bet Locked In!',
        message: `${amount} Coins on ${chosenOption.label} • Est. Payout ${potentialPayout} Coins`,
      });
      return true;
    },
    [bets, coinBalance, playerId, pushToast, recordTransaction, syncBalanceToSupabase, triggerDelta]
  );

  const resolveUserBet = useCallback(
    (userBetId, didWin) => {
      const target = userBets.find((ub) => ub.id === userBetId);
      if (!target || target.status !== 'active') return;

      const nextStatus = didWin ? 'won' : 'lost';
      setUserBets((prev) =>
        prev.map((ub) => (ub.id === userBetId ? { ...ub, status: nextStatus } : ub))
      );

      if (supabase) {
        supabase
          .from('user_bets')
          .update({ status: nextStatus })
          .eq('id', userBetId)
          .then(({ error }) => {
            if (error) console.warn('Supabase resolveUserBet error:', error.message);
          });
      }

      if (didWin) {
        addCoins(target.potentialPayout, `Won bet: ${target.optionLabel} (${target.title})`, 'bet_won');
        pushToast({
          type: 'success',
          title: `Victory! +${target.potentialPayout} Coins`,
          message: `Your pick "${target.optionLabel}" won!`,
        });
      } else {
        pushToast({
          type: 'warning',
          title: 'Bet Settled — Defeat',
          message: `${target.title} did not go your way this time.`,
        });
      }
    },
    [userBets, addCoins, pushToast]
  );

  const addBetComment = useCallback(
    (betId, text) => {
      if (!requireAuth('post a comment')) return;
      if (!text.trim()) return;
      const commentId = `c-${Date.now()}`;
      const cleanText = text.trim();

      setBets((prev) =>
        prev.map((b) =>
          b.id === betId
            ? {
                ...b,
                comments: [
                  {
                    id: commentId,
                    author: profile.name,
                    text: cleanText,
                    time: 'Just now',
                  },
                  ...b.comments,
                ],
              }
            : b
        )
      );

      if (supabase) {
        supabase
          .from('bet_comments')
          .insert({
            id: commentId,
            bet_id: betId,
            author: profile.name,
            text: cleanText,
          })
          .then(({ error }) => {
            if (error) console.warn('Supabase bet_comments insert error:', error.message);
          });
      }
    },
    [profile.name]
  );

  const addCommunityPost = useCallback(
    ({ message, game = 'all' }) => {
      if (!requireAuth('post in the Community Lounge')) return;
      if (!message.trim()) return;
      const postId = `feed-${Date.now()}`;
      const cleanMsg = message.trim();
      const avatar = profile.name.slice(0, 2).toUpperCase();

      setCommunityFeed((prev) => [
        {
          id: postId,
          author: profile.name,
          avatar,
          badge: profile.tier,
          game,
          message: cleanMsg,
          likes: 0,
          liked: false,
          time: 'Just now',
        },
        ...prev,
      ]);

      if (supabase) {
        supabase
          .from('community_posts')
          .insert({
            id: postId,
            author: profile.name,
            avatar,
            badge: profile.tier,
            game,
            message: cleanMsg,
            likes: 0,
          })
          .then(({ error }) => {
            if (error) console.warn('Supabase community_posts insert error:', error.message);
          });
      }

      pushToast({
        type: 'success',
        title: 'Posted to Lounge',
        message: 'Your message is live in the community feed.',
      });
    },
    [profile.name, profile.tier, pushToast]
  );

  // Notifications (Global Broadcast & Private Direct Messages)
  const sendNotification = useCallback(
    ({ targetPlayerId = null, targetPlayerName = 'All Users', title, message, type = 'global' }) => {
      if (!title.trim() || !message.trim()) return;
      const notifId = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const newNotif = {
        id: notifId,
        targetPlayerId: targetPlayerId || null,
        targetPlayerName: targetPlayerId ? targetPlayerName : 'All Users',
        title: title.trim(),
        message: message.trim(),
        type: targetPlayerId ? 'private' : type,
        sender: profile.name,
        time: 'Just now',
      };

      setNotifications((prev) => [newNotif, ...prev]);

      if (supabase) {
        supabase
          .from('notifications')
          .insert({
            id: notifId,
            target_player_id: targetPlayerId || null,
            target_player_name: newNotif.targetPlayerName,
            title: newNotif.title,
            message: newNotif.message,
            type: newNotif.type,
            sender: profile.name,
          })
          .then(({ error }) => {
            if (error) console.warn('Supabase notification insert error:', error.message);
          });
      }
    },
    [profile.name]
  );

  const markAllNotificationsRead = useCallback(() => {
    setReadNotificationIds(notifications.map((n) => n.id));
  }, [notifications]);

  // Admin: Add & Remove Users (always creates normal 'user'; admins can only be added in Supabase DB)
  const adminAddUser = useCallback(
    ({ name, email, coinBalance: initialCoins = 0 }) => {
      if (!name.trim() || !email.trim()) return;
      const role = 'user';
      const uid = `user-${Date.now()}`;
      const newUser = {
        id: uid,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role,
        status: 'active',
        banned: false,
        coin_balance: Number(initialCoins) || 0,
      };
      setAllProfiles((prev) => [newUser, ...prev]);
      if (supabase) {
        supabase.from('users').insert({
          id: uid,
          email: newUser.email,
          username: newUser.name,
          role,
          status: 'active',
          coin_balance: newUser.coin_balance,
        });
        supabase.from('profiles').insert({
          id: uid,
          email: newUser.email,
          name: newUser.name,
          role,
          status: 'active',
          banned: false,
          coin_balance: newUser.coin_balance,
        });
      }
      pushToast({ type: 'success', title: 'User Added', message: `${newUser.name} (${role}) added.` });
    },
    [pushToast]
  );

  const adminRemoveUser = useCallback(
    (targetId) => {
      const target = allProfiles.find((p) => p.id === targetId);
      setAllProfiles((prev) => prev.filter((p) => p.id !== targetId));
      if (supabase) {
        supabase.from('users').delete().eq('id', targetId);
        supabase.from('profiles').delete().eq('id', targetId);
      }
      pushToast({
        type: 'warning',
        title: 'User Removed',
        message: `${target?.name || 'User'} was removed from the platform.`,
      });
    },
    [allProfiles, pushToast]
  );

  // Admin: Organize Match (broadcasts notice) & Cancel Match (refunds + broadcasts notice)
  const adminOrganizeMatch = useCallback(
    (betPayload) => {
      const created = createBet(betPayload);
      if (created) {
        sendNotification({
          title: `New Official Match: ${created.title}`,
          message: `${created.options[0].label} vs ${created.options[1].label} (${created.startsAt}). Place your picks now!`,
          type: 'match',
        });
      }
      return created;
    },
    [createBet, sendNotification]
  );

  const adminCancelBet = useCallback(
    (betId) => {
      const targetBet = bets.find((b) => b.id === betId);
      if (!targetBet || targetBet.status === 'cancelled') return;
      if (!canAdminOrManageEntity(targetBet)) {
        pushToast({ type: 'error', title: 'Not Authorized', message: 'Only admins, the hoster, or their managers can cancel this match.' });
        return;
      }

      setBets((prev) =>
        prev.map((b) => (b.id === betId ? { ...b, status: 'cancelled', startsAt: 'CANCELLED' } : b))
      );

      if (supabase) {
        supabase.from('bets').update({ status: 'cancelled', starts_at: 'CANCELLED' }).eq('id', betId);
      }

      // Refund active user bets on this match
      userBets.forEach((ub) => {
        if (ub.betId === betId && ub.status === 'active') {
          setUserBets((prev) =>
            prev.map((item) => (item.id === ub.id ? { ...item, status: 'refunded' } : item))
          );
          addCoins(ub.stake, `Refund: ${targetBet.title} cancelled`, 'deposit');
        }
      });

      sendNotification({
        title: `Match Cancelled: ${targetBet.title}`,
        message: 'This match was cancelled by an Admin. All active stakes have been refunded.',
        type: 'match',
      });

      pushToast({
        type: 'warning',
        title: 'Match Cancelled',
        message: `"${targetBet.title}" cancelled and all users notified.`,
      });
    },
    [addCoins, bets, canAdminOrManageEntity, pushToast, sendNotification, userBets]
  );

  // Organizer / Manager / Admin: Edit, Postpone, Delete Bet/Match
  const updateBet = useCallback(
    (betId, updates) => {
      const target = bets.find((b) => b.id === betId);
      if (!canAdminOrManageEntity(target)) {
        pushToast({ type: 'error', title: 'Not Authorized', message: 'Only admins, the hoster, or their managers can edit this match.' });
        return;
      }
      setBets((prev) => prev.map((b) => (b.id === betId ? { ...b, ...updates } : b)));
      if (supabase) {
        const dbUpdates = {};
        if (updates.title !== undefined) dbUpdates.title = updates.title;
        if (updates.startsAt !== undefined) dbUpdates.starts_at = updates.startsAt;
        if (updates.description !== undefined) dbUpdates.description = updates.description;
        if (updates.liveUrl !== undefined) dbUpdates.live_url = updates.liveUrl;
        if (updates.status !== undefined) dbUpdates.status = updates.status;
        supabase.from('bets').update(dbUpdates).eq('id', betId);
      }
      pushToast({ type: 'success', title: 'Match Updated', message: 'Match details saved.' });
    },
    [bets, canAdminOrManageEntity, pushToast]
  );

  const postponeBet = useCallback(
    (betId, newTime = 'Postponed — New Time TBA') => {
      const target = bets.find((b) => b.id === betId);
      if (!target || !canAdminOrManageEntity(target)) {
        pushToast({ type: 'error', title: 'Not Authorized', message: 'Only admins, the hoster, or their managers can postpone this match.' });
        return;
      }
      setBets((prev) =>
        prev.map((b) => (b.id === betId ? { ...b, status: 'postponed', startsAt: newTime } : b))
      );
      if (supabase) {
        supabase.from('bets').update({ status: 'postponed', starts_at: newTime }).eq('id', betId);
      }
      sendNotification({
        title: `Match Postponed: ${target.title}`,
        message: `Rescheduled to: ${newTime}`,
        type: 'match',
      });
      pushToast({ type: 'warning', title: 'Match Postponed', message: 'All users have been notified.' });
    },
    [bets, canAdminOrManageEntity, pushToast, sendNotification]
  );

  const deleteBet = useCallback(
    (betId) => {
      const target = bets.find((b) => b.id === betId);
      if (!canAdminOrManageEntity(target)) {
        pushToast({ type: 'error', title: 'Not Authorized', message: 'Only admins, the hoster, or their managers can remove this match.' });
        return;
      }
      setBets((prev) => prev.filter((b) => b.id !== betId));
      if (supabase) {
        supabase.from('bets').delete().eq('id', betId);
      }
      pushToast({ type: 'info', title: 'Match Deleted', message: `"${target?.title || 'Match'}" removed.` });
    },
    [bets, canAdminOrManageEntity, pushToast]
  );

  // Admin: Organize & Cancel Events (broadcasts global notifications)
  const createEvent = useCallback(
    ({ title, game, description, posterUrl, startsAt, prizePool }) => {
      if (!title.trim()) return null;
      const evtId = `evt-${Date.now()}`;
      const newEvt = {
        id: evtId,
        title: title.trim(),
        game,
        description: description?.trim() || '',
        posterUrl: posterUrl?.trim() || `/games/${game}.jpg`,
        startsAt: startsAt?.trim() || 'Upcoming',
        prizePool: Number(prizePool) || 1000,
        status: 'upcoming',
        createdBy: profile.name,
        creatorId: playerId,
        managers: [],
      };
      setEvents((prev) => [newEvt, ...prev]);

      if (supabase) {
        supabase.from('events').insert({
          id: evtId,
          title: newEvt.title,
          game,
          description: newEvt.description,
          poster_url: newEvt.posterUrl,
          starts_at: newEvt.startsAt,
          prize_pool: newEvt.prizePool,
          status: 'upcoming',
          created_by: profile.name,
        });
      }

      sendNotification({
        title: `New Event: ${newEvt.title}`,
        message: `${newEvt.startsAt} • Prize Pool: ${newEvt.prizePool.toLocaleString()} Coins. ${newEvt.description}`,
        type: 'event',
      });

      pushToast({ type: 'success', title: 'Event Published!', message: 'All users have been notified.' });
      return newEvt;
    },
    [profile.name, pushToast, sendNotification]
  );

  const cancelEvent = useCallback(
    (eventId) => {
      const target = events.find((e) => e.id === eventId);
      if (!target || !canAdminOrManageEntity(target)) {
        pushToast({ type: 'error', title: 'Not Authorized', message: 'Only admins, the event hoster, or their managers can cancel this event.' });
        return;
      }
      setEvents((prev) => prev.map((e) => (e.id === eventId ? { ...e, status: 'cancelled' } : e)));
      if (supabase) {
        supabase.from('events').update({ status: 'cancelled' }).eq('id', eventId);
      }
      sendNotification({
        title: `Event Cancelled: ${target.title}`,
        message: 'This event has been cancelled.',
        type: 'event',
      });
      pushToast({ type: 'warning', title: 'Event Cancelled', message: 'All users have been notified.' });
    },
    [canAdminOrManageEntity, events, pushToast, sendNotification]
  );

  // Hoster / Manager / Admin: Edit, Postpone, Delete Events + Edit/Delete Notices
  const updateEvent = useCallback(
    (eventId, updates) => {
      const target = events.find((e) => e.id === eventId);
      if (!canAdminOrManageEntity(target)) {
        pushToast({ type: 'error', title: 'Not Authorized', message: 'Only admins, the event hoster, or their managers can edit this event.' });
        return;
      }
      setEvents((prev) => prev.map((e) => (e.id === eventId ? { ...e, ...updates } : e)));
      if (supabase) {
        const dbUpdates = {};
        if (updates.title !== undefined) dbUpdates.title = updates.title;
        if (updates.startsAt !== undefined) dbUpdates.starts_at = updates.startsAt;
        if (updates.description !== undefined) dbUpdates.description = updates.description;
        if (updates.prizePool !== undefined) dbUpdates.prize_pool = Number(updates.prizePool) || 0;
        if (updates.status !== undefined) dbUpdates.status = updates.status;
        supabase.from('events').update(dbUpdates).eq('id', eventId);
      }
      pushToast({ type: 'success', title: 'Event Updated', message: 'Event details saved.' });
    },
    [canAdminOrManageEntity, events, pushToast]
  );

  const postponeEvent = useCallback(
    (eventId, newTime = 'Postponed — New Date TBA') => {
      const target = events.find((e) => e.id === eventId);
      if (!target || !canAdminOrManageEntity(target)) {
        pushToast({ type: 'error', title: 'Not Authorized', message: 'Only admins, the event hoster, or their managers can postpone this event.' });
        return;
      }
      setEvents((prev) =>
        prev.map((e) => (e.id === eventId ? { ...e, status: 'postponed', startsAt: newTime } : e))
      );
      if (supabase) {
        supabase.from('events').update({ status: 'postponed', starts_at: newTime }).eq('id', eventId);
      }
      sendNotification({
        title: `Event Postponed: ${target.title}`,
        message: `New schedule: ${newTime}`,
        type: 'event',
      });
      pushToast({ type: 'warning', title: 'Event Postponed', message: 'All users have been notified.' });
    },
    [canAdminOrManageEntity, events, pushToast, sendNotification]
  );

  const deleteEvent = useCallback(
    (eventId) => {
      const target = events.find((e) => e.id === eventId);
      if (!canAdminOrManageEntity(target)) {
        pushToast({ type: 'error', title: 'Not Authorized', message: 'Only admins, the event hoster, or their managers can remove this event.' });
        return;
      }
      setEvents((prev) => prev.filter((e) => e.id !== eventId));
      if (supabase) {
        supabase.from('events').delete().eq('id', eventId);
      }
      pushToast({ type: 'info', title: 'Event Deleted', message: 'Event removed.' });
    },
    [canAdminOrManageEntity, events, pushToast]
  );

  const updateNotification = useCallback(
    (notifId, updates) => {
      setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, ...updates } : n)));
      if (supabase) {
        supabase.from('notifications').update(updates).eq('id', notifId);
      }
      pushToast({ type: 'success', title: 'Notice Updated', message: 'Notification updated.' });
    },
    [pushToast]
  );

  const deleteNotification = useCallback(
    (notifId) => {
      setNotifications((prev) => prev.filter((n) => n.id !== notifId));
      if (supabase) {
        supabase.from('notifications').delete().eq('id', notifId);
      }
      pushToast({ type: 'info', title: 'Notice Deleted', message: 'Notification removed.' });
    },
    [pushToast]
  );

  // Admin: Add a new game to the platform and notify all users
  const addGame = useCallback(
    ({ name, short, color = '#22d3ee', image = '' }) => {
      if (!name.trim()) return null;
      const slug = name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const gameId = slug || `game-${Date.now()}`;
      const newGame = {
        id: gameId,
        name: name.trim(),
        short: (short?.trim() || name.trim().slice(0, 4)).toUpperCase(),
        color: color || '#22d3ee',
        image: image?.trim() || '',
      };

      setGames((prev) => {
        if (prev.some((g) => g.id === gameId)) return prev;
        return [...prev, newGame];
      });

      if (supabase) {
        supabase
          .from('games')
          .upsert({
            id: gameId,
            name: newGame.name,
            short: newGame.short,
            color: newGame.color,
            image: newGame.image,
          })
          .then(({ error }) => {
            if (error) console.warn('Supabase addGame error:', error.message);
          });
      }

      sendNotification({
        title: `New Game Added: ${newGame.name}!`,
        message: `${newGame.name} (${newGame.short}) is now live in Bet Arena, Game Rooms, and Events!`,
        type: 'global',
      });

      pushToast({
        type: 'success',
        title: `Added ${newGame.name}`,
        message: 'All users have been notified about the new game.',
      });
      return newGame;
    },
    [pushToast, sendNotification]
  );

  // Moderate Bet Live Comments (Organizer or Admin can hide/unhide/remove)
  const moderateBetComment = useCallback((betId, commentId, action) => {
    setBets((prev) =>
      prev.map((b) => {
        if (b.id !== betId) return b;
        if (action === 'remove') {
          return { ...b, comments: b.comments.filter((c) => c.id !== commentId) };
        }
        const nextHidden = action === 'hide';
        return {
          ...b,
          comments: b.comments.map((c) => (c.id === commentId ? { ...c, isHidden: nextHidden } : c)),
        };
      })
    );
    if (supabase) {
      if (action === 'remove') {
        supabase.from('bet_comments').delete().eq('id', commentId);
      } else {
        supabase.from('bet_comments').update({ is_hidden: action === 'hide' }).eq('id', commentId);
      }
    }
  }, []);

  // Game Rooms: Create Room (requires min 100 Cron Coins), Edit/Postpone/Cancel/Delete, Post Posters, React, Comment & Moderate
  const createGameRoom = useCallback(
    ({ name, game, liveUrl, description }) => {
      if (!requireAuth('create a game room')) return null;
      if (profile.role !== 'admin' && coinBalance < 100) {
        pushToast({
          type: 'error',
          title: 'Minimum 100 Cron Coins Required',
          message: 'You need at least 100 Cron Coins in your wallet to create a Game Room.',
        });
        return null;
      }
      if (!name.trim()) return null;
      const roomId = `room-${Date.now()}`;
      const newRoom = {
        id: roomId,
        name: name.trim(),
        game,
        organizer: profile.name,
        creatorId: playerId,
        managers: [],
        status: 'active',
        liveUrl: liveUrl?.trim() || '',
        description: description?.trim() || 'Community game room.',
        posts: [],
      };
      setGameRooms((prev) => [newRoom, ...prev]);
      if (supabase) {
        supabase.from('game_rooms').insert({
          id: roomId,
          name: newRoom.name,
          game,
          organizer: profile.name,
          live_url: newRoom.liveUrl,
          description: newRoom.description,
        });
      }
      pushToast({ type: 'success', title: 'Game Room Created!', message: `${newRoom.name} is now open.` });
      return newRoom;
    },
    [coinBalance, profile.name, profile.role, pushToast]
  );

  const updateGameRoom = useCallback(
    (roomId, updates) => {
      const target = gameRooms.find((r) => r.id === roomId);
      if (!canAdminOrManageEntity(target)) {
        pushToast({ type: 'error', title: 'Not Authorized', message: 'Only admins, the room hoster, or their managers can edit this room.' });
        return;
      }
      setGameRooms((prev) => prev.map((r) => (r.id === roomId ? { ...r, ...updates } : r)));
      if (supabase) {
        const dbUpdates = {};
        if (updates.name !== undefined) dbUpdates.name = updates.name;
        if (updates.liveUrl !== undefined) dbUpdates.live_url = updates.liveUrl;
        if (updates.description !== undefined) dbUpdates.description = updates.description;
        supabase.from('game_rooms').update(dbUpdates).eq('id', roomId);
      }
      pushToast({ type: 'success', title: 'Room Updated', message: 'Game room details saved.' });
    },
    [canAdminOrManageEntity, gameRooms, pushToast]
  );

  const postponeGameRoom = useCallback(
    (roomId, note = 'Postponed — New Time TBA') => {
      const target = gameRooms.find((r) => r.id === roomId);
      if (!target || !canAdminOrManageEntity(target)) {
        pushToast({ type: 'error', title: 'Not Authorized', message: 'Only admins, the room hoster, or their managers can postpone this room.' });
        return;
      }
      setGameRooms((prev) =>
        prev.map((r) => (r.id === roomId ? { ...r, status: 'postponed', description: `${note} • ${r.description}` } : r))
      );
      sendNotification({
        title: `Game Room Postponed: ${target.name}`,
        message: note,
        type: 'global',
      });
      pushToast({ type: 'warning', title: 'Room Postponed', message: 'Users have been notified.' });
    },
    [canAdminOrManageEntity, gameRooms, pushToast, sendNotification]
  );

  const cancelGameRoom = useCallback(
    (roomId) => {
      const target = gameRooms.find((r) => r.id === roomId);
      if (!target || !canAdminOrManageEntity(target)) {
        pushToast({ type: 'error', title: 'Not Authorized', message: 'Only admins, the room hoster, or their managers can cancel this room.' });
        return;
      }
      setGameRooms((prev) => prev.map((r) => (r.id === roomId ? { ...r, status: 'cancelled' } : r)));
      sendNotification({
        title: `Game Room Cancelled: ${target.name}`,
        message: 'This game room session has been cancelled.',
        type: 'global',
      });
      pushToast({ type: 'warning', title: 'Room Cancelled', message: 'Users have been notified.' });
    },
    [canAdminOrManageEntity, gameRooms, pushToast, sendNotification]
  );

  const deleteGameRoom = useCallback(
    (roomId) => {
      const target = gameRooms.find((r) => r.id === roomId);
      if (!canAdminOrManageEntity(target)) {
        pushToast({ type: 'error', title: 'Not Authorized', message: 'Only admins, the room hoster, or their managers can remove this room.' });
        return;
      }
      setGameRooms((prev) => prev.filter((r) => r.id !== roomId));
      if (supabase) {
        supabase.from('game_rooms').delete().eq('id', roomId);
      }
      pushToast({ type: 'info', title: 'Game Room Deleted', message: 'Game room removed.' });
    },
    [canAdminOrManageEntity, gameRooms, pushToast]
  );

  // Hoster adds or removes a manager (by User ID, Referral Code CB-XXXXXX, or Username)
  const addEntityManager = useCallback(
    (kind, entityId, rawInput) => {
      const clean = (rawInput || '').trim();
      if (!clean) return false;
      const upper = clean.toUpperCase();

      const matched = allProfiles.find(
        (p) =>
          p.id === clean ||
          (p.referral_code && p.referral_code.toUpperCase() === upper) ||
          `CB-${String(p.id).slice(0, 6).toUpperCase()}` === upper ||
          (p.name && p.name.toLowerCase() === clean.toLowerCase())
      );

      const managerToken = matched ? matched.id : clean;
      const managerLabel = matched ? `${matched.name} (${matched.referral_code || matched.id.slice(0, 8)})` : clean;

      const applyAdd = (list, setList, table) => {
        const target = list.find((item) => item.id === entityId);
        if (!target || !isEntityHost(target)) {
          pushToast({ type: 'error', title: 'Only Hoster Allowed', message: 'Only the original hoster can add managers.' });
          return false;
        }
        const curr = Array.isArray(target.managers) ? target.managers : [];
        if (curr.includes(managerToken)) {
          pushToast({ type: 'info', title: 'Already Manager', message: `${managerLabel} is already a manager.` });
          return false;
        }
        const nextMgrs = [...curr, managerToken];
        setList((prev) => prev.map((item) => (item.id === entityId ? { ...item, managers: nextMgrs } : item)));
        if (supabase) {
          supabase.from(table).update({ managers: nextMgrs }).eq('id', entityId);
        }
        pushToast({ type: 'success', title: 'Manager Added', message: `${managerLabel} can now edit/manage your posts and controls.` });
        return true;
      };

      if (kind === 'bet') return applyAdd(bets, setBets, 'bets');
      if (kind === 'room') return applyAdd(gameRooms, setGameRooms, 'game_rooms');
      if (kind === 'event') return applyAdd(events, setEvents, 'events');
      return false;
    },
    [allProfiles, bets, events, gameRooms, isEntityHost, pushToast]
  );

  const removeEntityManager = useCallback(
    (kind, entityId, managerToken) => {
      const applyRem = (list, setList, table) => {
        const target = list.find((item) => item.id === entityId);
        if (!target || !isEntityHost(target)) return;
        const nextMgrs = (target.managers || []).filter((m) => m !== managerToken);
        setList((prev) => prev.map((item) => (item.id === entityId ? { ...item, managers: nextMgrs } : item)));
        if (supabase) {
          supabase.from(table).update({ managers: nextMgrs }).eq('id', entityId);
        }
        pushToast({ type: 'info', title: 'Manager Removed', message: 'Manager access revoked.' });
      };
      if (kind === 'bet') applyRem(bets, setBets, 'bets');
      if (kind === 'room') applyRem(gameRooms, setGameRooms, 'game_rooms');
      if (kind === 'event') applyRem(events, setEvents, 'events');
    },
    [bets, events, gameRooms, isEntityHost, pushToast]
  );

  const updateRoomPost = useCallback(
    (roomId, postId, updates) => {
      const room = gameRooms.find((r) => r.id === roomId);
      const post = room?.posts?.find((p) => p.id === postId);
      if (!canAdminOrManageEntity(room) && !canAdminOrManageEntity(post)) {
        pushToast({ type: 'error', title: 'Not Authorized', message: 'Only admins, the hoster, or their managers can edit this post.' });
        return;
      }
      setGameRooms((prev) =>
        prev.map((r) =>
          r.id === roomId
            ? { ...r, posts: r.posts.map((p) => (p.id === postId ? { ...p, ...updates } : p)) }
            : r
        )
      );
      if (supabase) {
        const dbUpdates = {};
        if (updates.title !== undefined) dbUpdates.title = updates.title;
        if (updates.details !== undefined) dbUpdates.details = updates.details;
        if (updates.posterUrl !== undefined) dbUpdates.poster_url = updates.posterUrl;
        supabase.from('room_posts').update(dbUpdates).eq('id', postId);
      }
      pushToast({ type: 'success', title: 'Post Updated', message: 'Room post saved.' });
    },
    [canAdminOrManageEntity, gameRooms, pushToast]
  );

  const deleteRoomPost = useCallback(
    (roomId, postId) => {
      const room = gameRooms.find((r) => r.id === roomId);
      const post = room?.posts?.find((p) => p.id === postId);
      if (!canAdminOrManageEntity(room) && !canAdminOrManageEntity(post)) {
        pushToast({ type: 'error', title: 'Not Authorized', message: 'Only admins, the hoster, or their managers can delete this post.' });
        return;
      }
      setGameRooms((prev) =>
        prev.map((r) =>
          r.id === roomId ? { ...r, posts: r.posts.filter((p) => p.id !== postId) } : r
        )
      );
      if (supabase) {
        supabase.from('room_posts').delete().eq('id', postId);
      }
      pushToast({ type: 'info', title: 'Post Deleted', message: 'Room post removed.' });
    },
    [canAdminOrManageEntity, gameRooms, pushToast]
  );

  const addRoomPost = useCallback(
    (roomId, { title, details, posterUrl }) => {
      if (!requireAuth('post in a game room')) return;
      if (!title.trim()) return;
      const postId = `rp-${Date.now()}`;
      const newPost = {
        id: postId,
        author: profile.name,
        title: title.trim(),
        details: details?.trim() || '',
        posterUrl: posterUrl?.trim() || '',
        reactions: { hype: 0, gg: 0, love: 0, clutch: 0 },
        hiddenReactions: [],
        time: 'Just now',
        comments: [],
      };
      setGameRooms((prev) =>
        prev.map((r) => (r.id === roomId ? { ...r, posts: [newPost, ...r.posts] } : r))
      );
      if (supabase) {
        supabase.from('room_posts').insert({
          id: postId,
          room_id: roomId,
          author: profile.name,
          title: newPost.title,
          details: newPost.details,
          poster_url: newPost.posterUrl,
        });
      }
      pushToast({ type: 'success', title: 'Poster Published', message: 'Posted to the game room.' });
    },
    [profile.name, pushToast]
  );

  const reactToRoomPost = useCallback((roomId, postId, reactionKey) => {
    if (!requireAuth('react to a post')) return;
    setGameRooms((prev) =>
      prev.map((r) => {
        if (r.id !== roomId) return r;
        return {
          ...r,
          posts: r.posts.map((p) => {
            if (p.id !== postId) return p;
            const nextReactions = {
              ...p.reactions,
              [reactionKey]: (p.reactions?.[reactionKey] || 0) + 1,
            };
            if (supabase) {
              supabase.from('room_posts').update({ reactions: nextReactions }).eq('id', postId);
            }
            return { ...p, reactions: nextReactions };
          }),
        };
      })
    );
  }, []);

  const moderateRoomReaction = useCallback((roomId, postId, reactionKey, action = 'hide') => {
    setGameRooms((prev) =>
      prev.map((r) => {
        if (r.id !== roomId) return r;
        return {
          ...r,
          posts: r.posts.map((p) => {
            if (p.id !== postId) return p;
            const hidden = new Set(p.hiddenReactions || []);
            const nextReactions = { ...p.reactions };
            if (action === 'remove') {
              nextReactions[reactionKey] = 0;
              hidden.add(reactionKey);
            } else if (hidden.has(reactionKey)) {
              hidden.delete(reactionKey);
            } else {
              hidden.add(reactionKey);
            }
            const hiddenArr = Array.from(hidden);
            if (supabase) {
              supabase
                .from('room_posts')
                .update({ reactions: nextReactions, hidden_reactions: hiddenArr })
                .eq('id', postId);
            }
            return { ...p, reactions: nextReactions, hiddenReactions: hiddenArr };
          }),
        };
      })
    );
  }, []);

  const addRoomComment = useCallback(
    (roomId, postId, text) => {
      if (!requireAuth('comment on a post')) return;
      if (!text.trim()) return;
      const commentId = `rc-${Date.now()}`;
      const cleanText = text.trim();
      setGameRooms((prev) =>
        prev.map((r) => {
          if (r.id !== roomId) return r;
          return {
            ...r,
            posts: r.posts.map((p) =>
              p.id === postId
                ? {
                    ...p,
                    comments: [
                      { id: commentId, author: profile.name, text: cleanText, isHidden: false, time: 'Just now' },
                      ...p.comments,
                    ],
                  }
                : p
            ),
          };
        })
      );
      if (supabase) {
        supabase.from('room_comments').insert({
          id: commentId,
          post_id: postId,
          author: profile.name,
          text: cleanText,
        });
      }
    },
    [profile.name]
  );

  const moderateRoomComment = useCallback((roomId, postId, commentId, action) => {
    setGameRooms((prev) =>
      prev.map((r) => {
        if (r.id !== roomId) return r;
        return {
          ...r,
          posts: r.posts.map((p) => {
            if (p.id !== postId) return p;
            if (action === 'remove') {
              return { ...p, comments: p.comments.filter((c) => c.id !== commentId) };
            }
            const nextHidden = action === 'hide';
            return {
              ...p,
              comments: p.comments.map((c) => (c.id === commentId ? { ...c, isHidden: nextHidden } : c)),
            };
          }),
        };
      })
    );
    if (supabase) {
      if (action === 'remove') {
        supabase.from('room_comments').delete().eq('id', commentId);
      } else {
        supabase.from('room_comments').update({ is_hidden: action === 'hide' }).eq('id', commentId);
      }
    }
  }, []);

  const toggleFeedLike = useCallback((postId) => {
    if (!requireAuth('react to community posts')) return;
    setCommunityFeed((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextLikes = p.liked ? Math.max(0, p.likes - 1) : p.likes + 1;
        if (supabase) {
          supabase
            .from('community_posts')
            .update({ likes: nextLikes })
            .eq('id', postId)
            .then(({ error }) => {
              if (error) console.warn('Supabase like update error:', error.message);
            });
        }
        return { ...p, liked: !p.liked, likes: nextLikes };
      })
    );
  }, []);

  return (
    <EconomyContext.Provider
      value={{
        playerId,
        isLoggedIn,
        loginUser,
        loginAdmin,
        loginWithOAuth,
        authError,
        setAuthError,
        authLoading,
        signupUser,
        logoutUser,
        coinBalance,
        freeCoins,
        paidCoins,
        lastDelta,
        profile,
        allProfiles,
        updateProfile,
        addCoins,
        deductCoins,
        claimDailyBonus,
        canClaimDaily,
        redeemReferralCode,
        paymentRequests,
        submitPaymentRequest,
        verifyPaymentRequest,
        adminSettleBet,
        adminOrganizeMatch,
        adminCancelBet,
        updateBet,
        postponeBet,
        deleteBet,
        adminAddUser,
        adminRemoveUser,
        adminAdjustCoins,
        adminGive80All,
        adminResetFreeCoins,
        adminResetAllFreeCoins,
        adminToggleBan,
        games,
        addGame,
        events,
        createEvent,
        updateEvent,
        postponeEvent,
        cancelEvent,
        deleteEvent,
        notifications,
        readNotificationIds,
        sendNotification,
        updateNotification,
        deleteNotification,
        markAllNotificationsRead,
        gameRooms,
        createGameRoom,
        updateGameRoom,
        postponeGameRoom,
        cancelGameRoom,
        deleteGameRoom,
        addRoomPost,
        reactToRoomPost,
        moderateRoomReaction,
        addRoomComment,
        moderateRoomComment,
        bets,
        createBet,
        placeBet,
        resolveUserBet,
        addBetComment,
        moderateBetComment,
        userBets,
        transactions,
        communityFeed,
        addCommunityPost,
        toggleFeedLike,
        toasts,
        pushToast,
        dismissToast,
        authPrompt,
        setAuthPrompt,
        requireAuth,
        confirmState,
        requestConfirm,
        closeConfirm,
        isEntityHost,
        canManageEntity,
        addEntityManager,
        removeEntityManager,
        updateRoomPost,
        deleteRoomPost,
      }}
    >
      {children}
    </EconomyContext.Provider>
  );
};
