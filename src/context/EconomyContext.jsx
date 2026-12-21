import React, { useState, useEffect, useCallback } from 'react';
import { EconomyContext } from './useEconomy';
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

export const EconomyProvider = ({ children }) => {
  const [coinBalance, setCoinBalance] = useState(() => {
    const saved = localStorage.getItem('cb_coin_balance') || localStorage.getItem('ag_coin_balance');
    return saved ? parseInt(saved, 10) : 1250;
  });

  const [lastDelta, setLastDelta] = useState(null);

  const [profile, setProfile] = useState(() =>
    loadStorage('cb_profile', {
      name: 'Player_One',
      tier: 'Pro Tier',
      bio: 'Competitive tactician & community bettor.',
      favoriteGame: 'valorant',
    })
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

  useEffect(() => {
    localStorage.setItem('cb_coin_balance', coinBalance.toString());
  }, [coinBalance]);

  useEffect(() => {
    localStorage.setItem('cb_profile', JSON.stringify(profile));
  }, [profile]);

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

  const recordTransaction = useCallback((type, label, amount) => {
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        type,
        label,
        amount,
        time: 'Just now',
      },
      ...prev.slice(0, 29),
    ]);
  }, []);

  const triggerDelta = useCallback((amount) => {
    setLastDelta({ amount, key: Date.now() });
  }, []);

  const addCoins = useCallback(
    (amount, label = 'Coin Deposit', type = 'deposit') => {
      if (amount <= 0) return;
      setCoinBalance((prev) => prev + amount);
      triggerDelta(amount);
      recordTransaction(type, label, amount);
    },
    [recordTransaction, triggerDelta]
  );

  const deductCoins = useCallback(
    (amount, label = 'Match Entry', type = 'bet_placed') => {
      if (amount <= 0) return false;
      let success = false;
      setCoinBalance((prev) => {
        if (prev >= amount) {
          success = true;
          return prev - amount;
        }
        return prev;
      });
      if (success) {
        triggerDelta(-amount);
        recordTransaction(type, label, -amount);
      }
      return success;
    },
    [recordTransaction, triggerDelta]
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
    addCoins(250, 'Daily Community Coin Drop', 'bonus');
    setLastDailyClaim(today);
    localStorage.setItem('cb_daily_claim', today);
    pushToast({
      type: 'success',
      title: '+250 Coins Claimed!',
      message: 'Daily Arena Drop added to your wallet.',
    });
    return true;
  }, [lastDailyClaim, addCoins, pushToast]);

  const canClaimDaily = lastDailyClaim !== new Date().toDateString();

  const updateProfile = useCallback(
    (updates) => {
      setProfile((prev) => ({ ...prev, ...updates }));
      pushToast({
        type: 'success',
        title: 'Profile Updated',
        message: 'Your player identity has been saved.',
      });
    },
    [pushToast]
  );

  // Organize a new community bet or wager lobby (Supabase-ready shape)
  const createBet = useCallback(
    ({ title, game, type, sideA, sideB, minBet, maxBet, startsAt, description, initialStake }) => {
      if (initialStake > 0 && coinBalance < initialStake) {
        pushToast({
          type: 'error',
          title: 'Insufficient Coins',
          message: `You need ${initialStake} coins to seed this bet.`,
        });
        return null;
      }

      const newBetId = `bet-${Date.now()}`;
      const seedA = initialStake > 0 ? initialStake : 0;

      const newBet = {
        id: newBetId,
        title: title.trim(),
        game,
        type,
        status: type === 'wager' ? 'open' : 'live',
        creator: profile.name,
        startsAt: startsAt || (type === 'wager' ? 'Open Challenge' : 'Starts in 15m'),
        description: description?.trim() || 'Community-organized match wager.',
        minBet: Number(minBet) || 25,
        maxBet: Number(maxBet) || 2500,
        participants: initialStake > 0 ? 1 : 0,
        options: [
          { id: 'opt-a', label: sideA.trim(), pool: seedA, backers: initialStake > 0 ? 1 : 0 },
          { id: 'opt-b', label: sideB.trim(), pool: 0, backers: 0 },
        ],
        comments: [],
      };

      if (initialStake > 0) {
        setCoinBalance((prev) => prev - initialStake);
        triggerDelta(-initialStake);
        recordTransaction('bet_placed', `Created & backed ${sideA.trim()} (${title.trim()})`, -initialStake);
        setUserBets((prev) => [
          {
            id: `ub-${Date.now()}`,
            betId: newBetId,
            title: title.trim(),
            game,
            optionId: 'opt-a',
            optionLabel: sideA.trim(),
            stake: initialStake,
            potentialPayout: Math.round(initialStake * 1.9),
            status: 'active',
            placedAt: 'Just now',
          },
          ...prev,
        ]);
      }

      setBets((prev) => [newBet, ...prev]);
      setCommunityFeed((prev) => [
        {
          id: `feed-${Date.now()}`,
          author: profile.name,
          avatar: profile.name.slice(0, 2).toUpperCase(),
          badge: 'Organizer',
          game,
          message: `Organized a new ${type === 'wager' ? 'wager lobby' : 'prediction pool'}: "${title.trim()}" (${sideA.trim()} vs ${sideB.trim()})`,
          likes: 1,
          liked: true,
          time: 'Just now',
        },
        ...prev,
      ]);

      pushToast({
        type: 'success',
        title: 'Bet Published!',
        message: `"${title.trim()}" is now live in the Arena.`,
      });
      return newBet;
    },
    [coinBalance, profile.name, pushToast, recordTransaction, triggerDelta]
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

      setCoinBalance((prev) => prev - amount);
      triggerDelta(-amount);
      recordTransaction('bet_placed', `Bet on ${chosenOption.label} (${targetBet.title})`, -amount);

      setBets((prev) =>
        prev.map((b) => {
          if (b.id !== betId) return b;
          return {
            ...b,
            participants: b.participants + 1,
            options: b.options.map((o) =>
              o.id === optionId ? { ...o, pool: o.pool + amount, backers: o.backers + 1 } : o
            ),
          };
        })
      );

      setUserBets((prev) => [
        {
          id: `ub-${Date.now()}`,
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

      pushToast({
        type: 'success',
        title: 'Bet Locked In!',
        message: `${amount} Coins on ${chosenOption.label} • Est. Payout ${potentialPayout} Coins`,
      });
      return true;
    },
    [bets, coinBalance, pushToast, recordTransaction, triggerDelta]
  );

  // Settle an active bet (for demoing payouts before Supabase backend)
  const resolveUserBet = useCallback(
    (userBetId, didWin) => {
      const target = userBets.find((ub) => ub.id === userBetId);
      if (!target || target.status !== 'active') return;

      setUserBets((prev) =>
        prev.map((ub) => (ub.id === userBetId ? { ...ub, status: didWin ? 'won' : 'lost' } : ub))
      );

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
      setBets((prev) =>
        prev.map((b) =>
          b.id === betId
            ? {
                ...b,
                comments: [
                  {
                    id: `c-${Date.now()}`,
                    author: profile.name,
                    text: text.trim(),
                    time: 'Just now',
                  },
                  ...b.comments,
                ],
              }
            : b
        )
      );
    },
    [profile.name]
  );

  const addCommunityPost = useCallback(
    ({ message, game = 'all' }) => {
      if (!message.trim()) return;
      setCommunityFeed((prev) => [
        {
          id: `feed-${Date.now()}`,
          author: profile.name,
          avatar: profile.name.slice(0, 2).toUpperCase(),
          badge: profile.tier,
          game,
          message: message.trim(),
          likes: 0,
          liked: false,
          time: 'Just now',
        },
        ...prev,
      ]);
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
      prev.map((p) =>
        p.id === postId
          ? { ...p, liked: !p.liked, likes: p.liked ? Math.max(0, p.likes - 1) : p.likes + 1 }
          : p
      )
    );
  }, []);

  return (
    <EconomyContext.Provider
      value={{
        coinBalance,
        lastDelta,
        profile,
        updateProfile,
        addCoins,
        deductCoins,
        claimDailyBonus,
        canClaimDaily,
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
