import React, { useState, useEffect, useCallback } from 'react';
import { EconomyContext } from './useEconomy';
import { supabase } from '../supabaseClient';
import {
  INITIAL_BETS,
  INITIAL_USER_BETS,
  INITIAL_TRANSACTIONS,
  INITIAL_COMMUNITY_FEED,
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
  startsAt: row.starts_at,
  description: row.description,
  minBet: row.min_bet,
  maxBet: row.max_bet,
  participants: row.participants,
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
      time: formatRelativeTime(c.created_at),
    })),
});

export const EconomyProvider = ({ children }) => {
  const [playerId, setPlayerId] = useState(getPlayerId);
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('cb_logged_in') === 'true');

  const [coinBalance, setCoinBalance] = useState(() => {
    const saved = localStorage.getItem('cb_coin_balance') || localStorage.getItem('ag_coin_balance');
    return saved ? parseInt(saved, 10) : 1250;
  });

  const [lastDelta, setLastDelta] = useState(null);

  const [profile, setProfile] = useState(() =>
    loadStorage('cb_profile', {
      name: 'Player_One',
      email: '',
      role: 'user', // 'user' | 'admin'
      banned: false,
      tier: 'Pro Tier',
      bio: 'Competitive tactician & community bettor.',
      favoriteGame: 'valorant',
    })
  );

  const [allProfiles, setAllProfiles] = useState(() =>
    loadStorage('cb_all_profiles', [
      { id: 'player-one', name: 'Player_One', email: 'player@coinbattle.gg', role: 'user', banned: false, coin_balance: 1250 },
      { id: 'admin-demo', name: 'ArenaAdmin', email: 'admin@coinbattle.gg', role: 'admin', banned: false, coin_balance: 99999 },
    ])
  );

  const [paymentRequests, setPaymentRequests] = useState(() =>
    loadStorage('cb_payment_requests', [
      {
        id: 'pay-demo-1',
        playerId: 'player-one',
        playerName: 'Player_One',
        packageName: 'Pro Vault',
        coinAmount: 1000,
        priceLabel: '$6.99',
        referenceCode: 'CB-8492',
        senderBank: 'Commercial Bank',
        receiptName: 'receipt_8492.png',
        receiptData: '',
        note: 'Transferred via online banking',
        status: 'waiting for payment verification',
        createdAt: '12m ago',
      },
    ])
  );

  const [bets, setBets] = useState(() => loadStorage('cb_bets', INITIAL_BETS));
  const [userBets, setUserBets] = useState(() => loadStorage('cb_user_bets', INITIAL_USER_BETS));
  const [transactions, setTransactions] = useState(() =>
    loadStorage('cb_transactions', INITIAL_TRANSACTIONS)
  );
  const [communityFeed, setCommunityFeed] = useState(() =>
    loadStorage('cb_community_feed', INITIAL_COMMUNITY_FEED)
  );
  const [lastDailyClaim, setLastDailyClaim] = useState(() =>
    localStorage.getItem('cb_daily_claim') || null
  );
  const [toasts, setToasts] = useState([]);

  // Sync from Supabase on mount
  useEffect(() => {
    if (!supabase) return;

    let cancelled = false;

    const hydrateFromSupabase = async () => {
      try {
        // Check active Supabase auth session
        const { data: authData } = await supabase.auth.getUser();
        const activeId = authData?.user?.id || playerId;
        if (authData?.user && !cancelled) {
          setPlayerId(authData.user.id);
          localStorage.setItem('cb_player_id', authData.user.id);
          setIsLoggedIn(true);
          localStorage.setItem('cb_logged_in', 'true');
        }

        // 1. Current Profile
        const { data: profileRow, error: profileErr } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', activeId)
          .maybeSingle();

        if (!profileErr && !cancelled) {
          if (profileRow) {
            setProfile({
              name: profileRow.name,
              email: profileRow.email || '',
              role: profileRow.role || 'user',
              banned: Boolean(profileRow.banned),
              tier: profileRow.tier,
              bio: profileRow.bio,
              favoriteGame: profileRow.favorite_game || 'valorant',
            });
            setCoinBalance(profileRow.coin_balance);
            if (profileRow.last_daily_claim) {
              setLastDailyClaim(profileRow.last_daily_claim);
            }
          } else {
            await supabase.from('profiles').upsert({
              id: activeId,
              name: profile.name,
              email: profile.email || '',
              role: profile.role || 'user',
              banned: false,
              tier: profile.tier,
              bio: profile.bio,
              favorite_game: profile.favoriteGame || 'valorant',
              coin_balance: coinBalance,
              last_daily_claim: lastDailyClaim,
            });
          }
        }

        // 2. All Profiles (for Admin Portal)
        const { data: allProfRows } = await supabase
          .from('profiles')
          .select('*')
          .order('coin_balance', { ascending: false });
        if (allProfRows && allProfRows.length > 0 && !cancelled) {
          setAllProfiles(allProfRows);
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
    return () => {
      cancelled = true;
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
    setLastDelta({ amount, key: Date.now() });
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
    setProfile((prev) => ({ ...prev, role: 'user' }));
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
        // Credit coins to target player
        if (target.playerId === playerId) {
          addCoins(target.coinAmount, `Bank Deposit Verified (${target.referenceCode})`, 'deposit');
        } else {
          setAllProfiles((prev) =>
            prev.map((p) =>
              p.id === target.playerId ? { ...p, coin_balance: (p.coin_balance || 0) + target.coinAmount } : p
            )
          );
          recordTransaction('deposit', `Bank Deposit Verified (${target.referenceCode})`, target.coinAmount, target.playerId);
          if (supabase) {
            supabase
              .from('profiles')
              .select('coin_balance')
              .eq('id', target.playerId)
              .maybeSingle()
              .then(({ data }) => {
                if (data) {
                  supabase
                    .from('profiles')
                    .update({ coin_balance: data.coin_balance + target.coinAmount })
                    .eq('id', target.playerId);
                }
              });
          }
        }
        pushToast({
          type: 'success',
          title: 'Payment Verified!',
          message: `Credited +${target.coinAmount.toLocaleString()} coins to ${target.playerName}.`,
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

  // Admin: adjust player coins or ban status
  const adminAdjustCoins = useCallback(
    (targetId, delta) => {
      setAllProfiles((prev) =>
        prev.map((p) => (p.id === targetId ? { ...p, coin_balance: Math.max(0, (p.coin_balance || 0) + delta) } : p))
      );
      if (targetId === playerId) {
        addCoins(delta, 'Admin Adjustment', 'bonus');
      }
      if (supabase) {
        const target = allProfiles.find((p) => p.id === targetId);
        const nextBal = Math.max(0, (target?.coin_balance || 0) + delta);
        supabase.from('profiles').update({ coin_balance: nextBal }).eq('id', targetId);
      }
      pushToast({ type: 'success', title: 'Coins Updated', message: `Adjusted balance by +${delta} coins.` });
    },
    [addCoins, allProfiles, playerId, pushToast]
  );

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
    const today = new Date().toDateString();
    if (lastDailyClaim === today) {
      pushToast({
        type: 'warning',
        title: 'Already Claimed',
        message: 'You already claimed today’s 250 Coin drop. Come back tomorrow!',
      });
      return false;
    }
    const nextBalance = coinBalance + 250;
    setCoinBalance(nextBalance);
    setLastDailyClaim(today);
    localStorage.setItem('cb_daily_claim', today);
    triggerDelta(250);
    recordTransaction('bonus', 'Daily Community Coin Drop', 250);
    syncBalanceToSupabase(nextBalance, { last_daily_claim: today });

    pushToast({
      type: 'success',
      title: '+250 Coins Claimed!',
      message: 'Daily Arena Drop added to your wallet.',
    });
    return true;
  }, [lastDailyClaim, coinBalance, triggerDelta, recordTransaction, syncBalanceToSupabase, pushToast]);

  const canClaimDaily = lastDailyClaim !== new Date().toDateString();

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

  // Organize a new community bet or wager lobby
  const createBet = useCallback(
    ({ title, game, type, sideA, sideB, minBet, maxBet, startsAt, description, initialStake }) => {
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
      const parsedMin = Number(minBet) || 25;
      const parsedMax = Number(maxBet) || 2500;

      const newBet = {
        id: newBetId,
        title: title.trim(),
        game,
        type,
        status: newStatus,
        creator: profile.name,
        startsAt: newStartsAt,
        description: newDesc,
        minBet: parsedMin,
        maxBet: parsedMax,
        participants: seedStake > 0 ? 1 : 0,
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
            starts_at: newStartsAt,
            description: newDesc,
            min_bet: parsedMin,
            max_bet: parsedMax,
            participants: newBet.participants,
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
      const amount = Number(stake);
      const targetBet = bets.find((b) => b.id === betId);
      if (!targetBet) return false;

      if (amount < targetBet.minBet || amount > targetBet.maxBet) {
        pushToast({
          type: 'error',
          title: 'Invalid Stake',
          message: `Stake must be between ${targetBet.minBet} and ${targetBet.maxBet} coins.`,
        });
        return false;
      }

      if (coinBalance < amount) {
        pushToast({
          type: 'error',
          title: 'Insufficient Coins',
          message: 'Top up in the Store or claim your Daily Drop.',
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

  const toggleFeedLike = useCallback((postId) => {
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
        signupUser,
        logoutUser,
        coinBalance,
        lastDelta,
        profile,
        allProfiles,
        updateProfile,
        addCoins,
        deductCoins,
        claimDailyBonus,
        canClaimDaily,
        paymentRequests,
        submitPaymentRequest,
        verifyPaymentRequest,
        adminSettleBet,
        adminAdjustCoins,
        adminToggleBan,
        bets,
        createBet,
        placeBet,
        resolveUserBet,
        addBetComment,
        userBets,
        transactions,
        communityFeed,
        addCommunityPost,
        toggleFeedLike,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </EconomyContext.Provider>
  );
};
