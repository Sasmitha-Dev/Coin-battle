export const SUPPORTED_GAMES = [
  { id: 'all', name: 'All Games', short: 'ALL', color: '#FF6B00', image: '/games/valorant.jpg' },
  { id: 'valorant', name: 'Valorant', short: 'VAL', color: '#ff4655', image: '/games/valorant.jpg' },
  { id: 'cs2', name: 'Counter-Strike 2', short: 'CS2', color: '#f59e0b', image: '/games/cs2.jpg' },
  { id: 'lol', name: 'League of Legends', short: 'LoL', color: '#3b82f6', image: '/games/lol.jpg' },
  { id: 'rocket-league', name: 'Rocket League', short: 'RL', color: '#00d2ff', image: '/games/rocket-league.jpg' },
  { id: 'apex', name: 'Apex Legends', short: 'APEX', color: '#ef4444', image: '/games/apex.jpg' },
  { id: 'fortnite', name: 'Fortnite', short: 'FN', color: '#a855f7', image: '/games/fortnite.jpg' },
];

export const INITIAL_BETS = [
  {
    id: 'bet-101',
    title: 'VCT Americas: Sentinels vs Cloud9',
    game: 'valorant',
    type: 'pool', // 'pool' (community prediction) or 'wager' (head-to-head lobby)
    status: 'live',
    creator: 'VCT_Insider',
    startsAt: 'LIVE NOW',
    description: 'Best of 3 map series. Community pool settles automatically on final map win.',
    minBet: 100,
    maxBet: 2500,
    participants: 142,
    options: [
      { id: 'opt-a', label: 'Sentinels', pool: 18400, backers: 89 },
      { id: 'opt-b', label: 'Cloud9', pool: 11200, backers: 53 },
    ],
    comments: [
      { id: 'c1', author: 'NeonSamurai', text: 'TenZ is locked in tonight, easy Sentinels 2-0.', time: '4m ago' },
      { id: 'c2', author: 'CypherPulse', text: 'C9 upset odds are too juicy to pass up!', time: '2m ago' },
    ],
  },
  {
    id: 'bet-102',
    title: 'CS2 Faceit Level 10 — 5v5 Mirage Wager',
    game: 'cs2',
    type: 'wager',
    status: 'open',
    creator: 'Kaos_AWP',
    startsAt: 'Starts in 8m',
    description: 'Open 5v5 squad wager. Captain vs Captain draft. Anti-cheat required.',
    minBet: 100,
    maxBet: 1000,
    participants: 18,
    options: [
      { id: 'opt-a', label: 'Team Kaos', pool: 4200, backers: 10 },
      { id: 'opt-b', label: 'Challenger Stack', pool: 3600, backers: 8 },
    ],
    comments: [
      { id: 'c3', author: 'Kaos_AWP', text: 'Need 2 more riflers on Challenger side, let us run it!', time: '6m ago' },
    ],
  },
  {
    id: 'bet-103',
    title: 'LCK Showdown: T1 vs Gen.G',
    game: 'lol',
    type: 'upcoming',
    status: 'upcoming',
    creator: 'RiftOracle',
    startsAt: 'Starts in 45m',
    description: 'Bo5 Grand Finals rematch. First Baron & series winner predictions open.',
    minBet: 100,
    maxBet: 5000,
    participants: 316,
    options: [
      { id: 'opt-a', label: 'T1', pool: 42500, backers: 184 },
      { id: 'opt-b', label: 'Gen.G', pool: 36900, backers: 132 },
    ],
    comments: [
      { id: 'c4', author: 'FakerFan99', text: 'All-in on T1, never doubt the playoffs buff.', time: '12m ago' },
    ],
  },
  {
    id: 'bet-104',
    title: 'Rocket League 2v2 SSL Showmatch',
    game: 'rocket-league',
    type: 'wager',
    status: 'live',
    creator: 'BoostGod',
    startsAt: 'LIVE • Game 3/5',
    description: 'High-flying aerial 2v2 showdown. Winner takes 95% of community & player pool.',
    minBet: 100,
    maxBet: 1500,
    participants: 64,
    options: [
      { id: 'opt-a', label: 'FlipReset Duo', pool: 6400, backers: 37 },
      { id: 'opt-b', label: 'DemoKings', pool: 4900, backers: 27 },
    ],
    comments: [],
  },
  {
    id: 'bet-105',
    title: 'Apex Predator Lobby — Most Kills Squad',
    game: 'apex',
    type: 'pool',
    status: 'upcoming',
    creator: 'WraithMain',
    startsAt: 'Starts in 20m',
    description: '3-game kill race between top ranked trios on World’s Edge.',
    minBet: 100,
    maxBet: 2000,
    participants: 91,
    options: [
      { id: 'opt-a', label: 'ZeroGravity Trio', pool: 9800, backers: 51 },
      { id: 'opt-b', label: 'TSM_Academy', pool: 8200, backers: 40 },
    ],
    comments: [],
  },
  {
    id: 'bet-106',
    title: 'Fortnite Zero Build 1v1 Boxfight',
    game: 'fortnite',
    type: 'wager',
    status: 'open',
    creator: 'PixelBuildz',
    startsAt: 'Open Challenge',
    description: 'First to 7 rounds wins. Spectator stream linked in lobby.',
    minBet: 100,
    maxBet: 500,
    participants: 12,
    options: [
      { id: 'opt-a', label: 'PixelBuildz', pool: 1250, backers: 7 },
      { id: 'opt-b', label: 'The Challenger', pool: 950, backers: 5 },
    ],
    comments: [],
  },
];

export const INITIAL_USER_BETS = [];

export const INITIAL_TRANSACTIONS = [];

export const INITIAL_COMMUNITY_FEED = [
  {
    id: 'feed-1',
    author: 'NeonSamurai',
    avatar: 'NS',
    badge: 'High Roller',
    game: 'valorant',
    message: 'Just dropped 500 Coins on Sentinels! Who else is riding the wave tonight?',
    likes: 24,
    liked: false,
    time: '3m ago',
  },
  {
    id: 'feed-2',
    author: 'Kaos_AWP',
    avatar: 'KA',
    badge: 'Organizer',
    game: 'cs2',
    message: 'Hosted a fresh 5v5 Mirage wager lobby. Looking for a solid challenger squad — 100 Coin entry.',
    likes: 18,
    liked: false,
    time: '8m ago',
  },
  {
    id: 'feed-3',
    author: 'RiftOracle',
    avatar: 'RO',
    badge: 'Top Analyst',
    game: 'lol',
    message: 'Gen.G vs T1 odds are almost 50/50 right now. Best value match of the weekend.',
    likes: 41,
    liked: true,
    time: '19m ago',
  },
];

export const LEADERBOARD_PLAYERS = [
  { rank: 1, name: 'NeonSamurai', tier: 'Apex Legend', wins: 142, winRate: '71%', profit: 24850 },
  { rank: 2, name: 'RiftOracle', tier: 'Grandmaster', wins: 118, winRate: '68%', profit: 19420 },
  { rank: 3, name: 'Kaos_AWP', tier: 'Master', wins: 96, winRate: '64%', profit: 14300 },
  { rank: 4, name: 'CypherPulse', tier: 'Diamond', wins: 84, winRate: '61%', profit: 9870 },
  { rank: 5, name: 'BoostGod', tier: 'Platinum', wins: 73, winRate: '58%', profit: 6540 },
];

export const INITIAL_EVENTS = [
  {
    id: 'evt-1',
    title: 'Coin Battle Valorant Winter Cup',
    game: 'valorant',
    description: '16-team single elimination community championship. Live stream finals & 10,000 Coin prize pool.',
    posterUrl: '/games/valorant.jpg',
    startsAt: 'Saturday 8:00 PM',
    prizePool: 10000,
    status: 'upcoming',
    createdBy: 'ArenaAdmin',
  },
  {
    id: 'evt-2',
    title: 'CS2 Mirage Midnight Showdown',
    game: 'cs2',
    description: 'Open 5v5 Faceit-verified community clash with live caster desk.',
    posterUrl: '/games/cs2.jpg',
    startsAt: 'LIVE NOW',
    prizePool: 5000,
    status: 'live',
    createdBy: 'ArenaAdmin',
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    targetPlayerId: null,
    targetPlayerName: 'All Users',
    title: 'Welcome to Coin Battle Season 1',
    message: 'New Game Rooms, live stream match links, and bank top-up verification are now live!',
    type: 'global',
    sender: 'ArenaAdmin',
    time: '1h ago',
  },
];

export const INITIAL_GAME_ROOMS = [
  {
    id: 'room-1',
    name: 'VCT Watchparty & Scrims Room',
    game: 'valorant',
    organizer: 'VCT_Insider',
    liveUrl: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
    description: 'Official community watchparty room. Drop your match posters, react to highlights, and organize 5v5 scrims.',
    posts: [
      {
        id: 'rp-1',
        author: 'VCT_Insider',
        title: 'Grand Finals Poster — Sentinels vs Cloud9',
        details: 'Bo3 starts tonight! Tune into our YouTube Live stream and back your side in the Bet Arena.',
        posterUrl: '/games/valorant.jpg',
        reactions: { hype: 18, gg: 9, love: 14, clutch: 7 },
        hiddenReactions: [],
        time: '14m ago',
        comments: [
          { id: 'rc-1', author: 'NeonSamurai', text: 'This poster looks sick! Watching live now.', isHidden: false, time: '8m ago' },
        ],
      },
    ],
  },
  {
    id: 'room-2',
    name: 'CS2 High-Stakes Mirage Hub',
    game: 'cs2',
    organizer: 'Kaos_AWP',
    liveUrl: 'https://www.facebook.com/gaming',
    description: '5v5 Mirage wagers, team recruitment, and live Facebook Gaming broadcast.',
    posts: [
      {
        id: 'rp-2',
        author: 'Kaos_AWP',
        title: 'Midnight Mirage 5v5 — Open Bracket',
        details: 'Looking for 2 more challenger stacks. 100 Coin entry per player.',
        posterUrl: '/games/cs2.jpg',
        reactions: { hype: 11, gg: 5, love: 4, clutch: 9 },
        hiddenReactions: [],
        time: '32m ago',
        comments: [],
      },
    ],
  },
];
