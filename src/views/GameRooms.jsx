import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Tv,
  PlusCircle,
  Search,
  Send,
  Eye,
  EyeOff,
  Trash2,
  Image as ImageIcon,
  Upload,
  X,
  Users,
  Calendar,
  Edit3,
  Clock,
  Ban,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { useEconomy } from '../context/useEconomy';
import GameIcon from '../components/GameIcon';

const REACTION_TYPES = [
  { key: 'hype', emoji: '🔥', label: 'Hype' },
  { key: 'gg', emoji: '🏆', label: 'GG' },
  { key: 'love', emoji: '❤️', label: 'Love' },
  { key: 'clutch', emoji: '⚡', label: 'Clutch' },
];

const GameRooms = () => {
  const {
    gameRooms,
    createGameRoom,
    updateGameRoom,
    postponeGameRoom,
    cancelGameRoom,
    deleteGameRoom,
    addRoomPost,
    updateRoomPost,
    deleteRoomPost,
    reactToRoomPost,
    moderateRoomReaction,
    addRoomComment,
    moderateRoomComment,
    isEntityHost,
    canManageEntity,
    addEntityManager,
    removeEntityManager,
    events,
    games,
    coinBalance,
    profile,
    requireAuth,
    requestConfirm,
  } = useEconomy();

  const [selectedRoomId, setSelectedRoomId] = useState(gameRooms[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [isEditingRoom, setIsEditingRoom] = useState(false);
  const [editRoomName, setEditRoomName] = useState('');
  const [editRoomUrl, setEditRoomUrl] = useState('');
  const [editRoomDesc, setEditRoomDesc] = useState('');

  // Create Room Form
  const [roomName, setRoomName] = useState('');
  const [roomGame, setRoomGame] = useState('valorant');
  const [roomLiveUrl, setRoomLiveUrl] = useState('');
  const [roomDesc, setRoomDesc] = useState('');

  // Create Post Form
  const [postTitle, setPostTitle] = useState('');
  const [postDetails, setPostDetails] = useState('');
  const [postPosterUrl, setPostPosterUrl] = useState('');

  // Per-post comment inputs
  const [commentInputs, setCommentInputs] = useState({});
  const [roomManagerInput, setRoomManagerInput] = useState('');
  const [editingPostId, setEditingPostId] = useState(null);
  const [editPostTitle, setEditPostTitle] = useState('');
  const [editPostDetails, setEditPostDetails] = useState('');
  const [editPostPosterUrl, setEditPostPosterUrl] = useState('');

  const selectableGames = games.filter((g) => g.id !== 'all');
  const q = searchQuery.trim().toLowerCase();

  const filteredRooms = useMemo(
    () =>
      gameRooms.filter(
        (r) =>
          !q ||
          r.name.toLowerCase().includes(q) ||
          r.game.toLowerCase().includes(q) ||
          r.organizer.toLowerCase().includes(q)
      ),
    [gameRooms, q]
  );

  const activeRoom =
    filteredRooms.find((r) => r.id === selectedRoomId) || filteredRooms[0] || null;

  const isRoomHost = activeRoom && isEntityHost(activeRoom);
  const isOrganizerOrAdmin = activeRoom && canManageEntity(activeRoom);

  const handleCreateRoom = (e) => {
    e.preventDefault();
    requestConfirm({
      message: `Create Game Room "${roomName.trim()}"?`,
      onConfirm: () => {
        const created = createGameRoom({
          name: roomName,
          game: roomGame,
          liveUrl: roomLiveUrl,
          description: roomDesc,
        });
        if (created) {
          setSelectedRoomId(created.id);
          setRoomName('');
          setRoomLiveUrl('');
          setRoomDesc('');
          setShowCreateRoom(false);
        }
      },
    });
  };

  const handlePosterUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPostPosterUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddPost = (e) => {
    e.preventDefault();
    if (!activeRoom || !postTitle.trim()) return;
    addRoomPost(activeRoom.id, {
      title: postTitle,
      details: postDetails,
      posterUrl: postPosterUrl,
    });
    setPostTitle('');
    setPostDetails('');
    setPostPosterUrl('');
  };

  const handleAddComment = (e, postId) => {
    e.preventDefault();
    const text = commentInputs[postId] || '';
    if (!activeRoom || !text.trim()) return;
    addRoomComment(activeRoom.id, postId, text);
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ paddingTop: '1rem' }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-rose)', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            <Tv size={16} /> ORGANIZER GAME ROOMS & EVENTS
          </div>
          <h1 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', margin: 0 }}>
            Game Rooms & <span className="text-gradient">Event Posters</span>
          </h1>
          <p className="text-text-muted" style={{ marginTop: '0.35rem', fontSize: '0.94rem' }}>
            Organizers host watchparties, post event posters, share live links, and moderate viewer reactions & comments.
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => requireAuth('create a game room') && setShowCreateRoom(true)}>
          <PlusCircle size={17} /> Create Game Room
        </button>
      </div>

      {/* Upcoming Admin Events Strip */}
      {events.length > 0 && (
        <div style={{ marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem', fontWeight: 700, fontSize: '0.95rem' }}>
            <Calendar size={16} className="text-gold" /> Official Events
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
            {events.slice(0, 4).map((ev) => (
              <div key={ev.id} className="glass-panel" style={{ padding: '1rem', display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
                {ev.posterUrl && (
                  <img src={ev.posterUrl} alt={ev.title} style={{ width: '58px', height: '58px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }} />
                )}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ev.title}</div>
                  <div className="text-text-muted" style={{ fontSize: '0.76rem' }}>{ev.startsAt} • {ev.prizePool.toLocaleString()} Coins</div>
                  <span style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', color: ev.status === 'cancelled' ? 'var(--color-rose)' : 'var(--color-emerald)' }}>
                    {ev.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search & Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 320px) 1fr', gap: '1.5rem', alignItems: 'start' }} className="rooms-layout">
        {/* Left Sidebar: Room List */}
        <div className="glass-panel" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
            <input
              className="cb-input"
              placeholder="Search game rooms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '2.3rem' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {filteredRooms.map((room) => {
              const isSelected = activeRoom?.id === room.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => setSelectedRoomId(room.id)}
                  style={{
                    textAlign: 'left',
                    padding: '0.85rem',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    background: isSelected ? 'rgba(251, 191, 36, 0.14)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${isSelected ? 'var(--color-gold)' : 'var(--color-border)'}`,
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.7rem',
                  }}
                >
                  <GameIcon gameId={room.game} size={28} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {room.name}
                    </div>
                    <div className="text-text-muted" style={{ fontSize: '0.75rem' }}>
                      Host: {room.organizer} • {room.posts.length} posts
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Main Area: Active Room */}
        {activeRoom ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Room Header */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
                    <GameIcon gameId={activeRoom.game} size={24} />
                    <span className="text-text-muted" style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Users size={14} /> Organized by <strong className="text-cyan">{activeRoom.organizer}</strong>
                    </span>
                  </div>
                  <h2 style={{ margin: '0 0 0.35rem', fontSize: '1.55rem' }}>{activeRoom.name}</h2>
                  <p className="text-text-muted" style={{ fontSize: '0.9rem' }}>{activeRoom.description}</p>
                </div>

                {activeRoom.liveUrl && (
                  <a
                    href={activeRoom.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline"
                    style={{ borderColor: 'var(--color-rose)', color: 'var(--color-rose)' }}
                  >
                    <Tv size={16} /> Watch Live Stream
                  </a>
                )}
              </div>

              {/* Organizer / Admin Room Controls */}
              {isOrganizerOrAdmin && (
                <div style={{ marginTop: '1rem', paddingTop: '0.85rem', borderTop: '1px solid var(--color-border)' }}>
                  {isEditingRoom ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                      <input className="cb-input" value={editRoomName} onChange={(e) => setEditRoomName(e.target.value)} placeholder="Room Name" />
                      <input className="cb-input" type="url" value={editRoomUrl} onChange={(e) => setEditRoomUrl(e.target.value)} placeholder="Live Stream Link" />
                      <textarea className="cb-textarea" rows={2} value={editRoomDesc} onChange={(e) => setEditRoomDesc(e.target.value)} placeholder="Room Description" />
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button type="button" className="btn btn-ghost" style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }} onClick={() => setIsEditingRoom(false)}>Cancel</button>
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                          onClick={() => {
                            updateGameRoom(activeRoom.id, { name: editRoomName, liveUrl: editRoomUrl, description: editRoomDesc });
                            setIsEditingRoom(false);
                          }}
                        >
                          <Check size={14} /> Save Room
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className="text-text-muted" style={{ fontSize: '0.76rem', fontWeight: 700, marginRight: 'auto' }}>
                        ROOM CONTROLS {activeRoom.status && activeRoom.status !== 'active' ? `(${activeRoom.status.toUpperCase()})` : ''}:
                      </span>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem' }}
                        onClick={() => {
                          setEditRoomName(activeRoom.name);
                          setEditRoomUrl(activeRoom.liveUrl || '');
                          setEditRoomDesc(activeRoom.description || '');
                          setIsEditingRoom(true);
                        }}
                      >
                        <Edit3 size={13} /> Edit
                      </button>
                      <button type="button" className="btn btn-ghost" style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem', color: 'var(--color-gold)' }} onClick={() => requestConfirm({ message: `Postpone room "${activeRoom.name}" and notify users?`, onConfirm: () => postponeGameRoom(activeRoom.id) })}>
                        <Clock size={13} /> Postpone
                      </button>
                      <button type="button" className="btn btn-ghost" style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem', color: 'var(--color-rose)' }} onClick={() => requestConfirm({ tone: 'danger', message: `Cancel room "${activeRoom.name}" and notify users?`, onConfirm: () => cancelGameRoom(activeRoom.id) })}>
                        <Ban size={13} /> Cancel
                      </button>
                      <button type="button" className="btn btn-ghost" style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem', color: 'var(--color-rose)' }} onClick={() => requestConfirm({ tone: 'danger', message: `Permanently delete room "${activeRoom.name}"?`, onConfirm: () => deleteGameRoom(activeRoom.id) })}>
                        <Trash2 size={13} /> Delete
                      </button>

                      {isRoomHost && (
                        <div style={{ width: '100%', marginTop: '0.55rem', paddingTop: '0.55rem', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                          <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', flexWrap: 'wrap' }}>
                            <input
                              className="cb-input"
                              style={{ flex: 1, minWidth: '180px', padding: '0.38rem 0.65rem', fontSize: '0.78rem' }}
                              value={roomManagerInput}
                              onChange={(e) => setRoomManagerInput(e.target.value)}
                              placeholder="Add room manager by User ID, Referral ID (CB-...), or username"
                            />
                            <button
                              type="button"
                              className="btn btn-ghost"
                              style={{ padding: '0.36rem 0.7rem', fontSize: '0.76rem' }}
                              onClick={() => {
                                if (!roomManagerInput.trim()) return;
                                requestConfirm({
                                  message: `Allow "${roomManagerInput.trim()}" to manage "${activeRoom.name}" and its posts?`,
                                  onConfirm: () => {
                                    if (addEntityManager('room', activeRoom.id, roomManagerInput)) {
                                      setRoomManagerInput('');
                                    }
                                  },
                                });
                              }}
                            >
                              <Users size={13} /> Add Manager
                            </button>
                          </div>
                          {Array.isArray(activeRoom.managers) && activeRoom.managers.length > 0 && (
                            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', alignItems: 'center' }}>
                              <span className="text-text-muted" style={{ fontSize: '0.72rem' }}>Room Managers:</span>
                              {activeRoom.managers.map((mgr) => (
                                <span key={mgr} className="badge badge-neutral" style={{ fontSize: '0.7rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                  {mgr}
                                  <button
                                    type="button"
                                    aria-label={`Remove room manager ${mgr}`}
                                    style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, display: 'inline-flex' }}
                                    onClick={() =>
                                      requestConfirm({
                                        tone: 'danger',
                                        message: `Remove manager "${mgr}" from "${activeRoom.name}"?`,
                                        onConfirm: () => removeEntityManager('room', activeRoom.id, mgr),
                                      })
                                    }
                                  >
                                    <X size={11} />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Post Poster & Event Details Form (for Organizers/Admins or any room creator) */}
            <form onSubmit={handleAddPost} className="glass-panel" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <ImageIcon size={17} className="text-gold" /> Post Event Poster & Details
              </div>
              <input
                className="cb-input"
                placeholder="Poster / Announcement Title"
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                required
              />
              <textarea
                className="cb-textarea"
                rows={2}
                placeholder="Share tournament details, brackets, or live stream notes..."
                value={postDetails}
                onChange={(e) => setPostDetails(e.target.value)}
              />
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  className="cb-input"
                  placeholder="Poster Image URL (or upload below)"
                  value={postPosterUrl}
                  onChange={(e) => setPostPosterUrl(e.target.value)}
                  style={{ flex: '1 1 220px' }}
                />
                <label className="btn btn-ghost" style={{ cursor: 'pointer', fontSize: '0.82rem' }}>
                  <Upload size={15} /> Upload Poster
                  <input type="file" accept="image/*" onChange={handlePosterUpload} style={{ display: 'none' }} />
                </label>
                <button type="submit" className="btn btn-primary" disabled={!postTitle.trim()}>
                  Publish Post
                </button>
              </div>
            </form>

            {/* Room Posts Feed */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              {activeRoom.posts.map((post) => {
                const hiddenReacts = post.hiddenReactions || [];
                const canManagePost = isOrganizerOrAdmin || canManageEntity(post);
                const visibleComments = (post.comments || []).filter(
                  (c) => isOrganizerOrAdmin || !c.isHidden
                );

                return (
                  <motion.div key={post.id} layout className="glass-panel" style={{ padding: '1.45rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <strong className="text-cyan">{post.author}</strong>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <span className="text-text-muted" style={{ fontSize: '0.78rem' }}>{post.time}</span>
                        {canManagePost && (
                          <>
                            <button
                              type="button"
                              className="btn btn-ghost"
                              style={{ padding: '0.25rem 0.55rem', fontSize: '0.72rem' }}
                              onClick={() => {
                                setEditingPostId(post.id);
                                setEditPostTitle(post.title || '');
                                setEditPostDetails(post.details || '');
                                setEditPostPosterUrl(post.posterUrl || '');
                              }}
                            >
                              <Edit3 size={12} /> Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost"
                              style={{ padding: '0.25rem 0.55rem', fontSize: '0.72rem', color: 'var(--color-rose)' }}
                              onClick={() =>
                                requestConfirm({
                                  tone: 'danger',
                                  message: `Delete post "${post.title}"?`,
                                  onConfirm: () => deleteRoomPost(activeRoom.id, post.id),
                                })
                              }
                            >
                              <Trash2 size={12} /> Delete
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {editingPostId === post.id ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginBottom: '0.9rem' }}>
                        <input
                          className="cb-input"
                          value={editPostTitle}
                          onChange={(e) => setEditPostTitle(e.target.value)}
                          placeholder="Post Title"
                        />
                        <textarea
                          className="cb-textarea"
                          rows={2}
                          value={editPostDetails}
                          onChange={(e) => setEditPostDetails(e.target.value)}
                          placeholder="Post Details"
                        />
                        <input
                          className="cb-input"
                          value={editPostPosterUrl}
                          onChange={(e) => setEditPostPosterUrl(e.target.value)}
                          placeholder="Poster Image URL"
                        />
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <button type="button" className="btn btn-ghost" style={{ padding: '0.32rem 0.7rem', fontSize: '0.76rem' }} onClick={() => setEditingPostId(null)}>
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="btn btn-primary"
                            style={{ padding: '0.32rem 0.7rem', fontSize: '0.76rem' }}
                            onClick={() => {
                              updateRoomPost(activeRoom.id, post.id, {
                                title: editPostTitle,
                                details: editPostDetails,
                                posterUrl: editPostPosterUrl,
                              });
                              setEditingPostId(null);
                            }}
                          >
                            <Check size={13} /> Save Post
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h3 style={{ margin: '0 0 0.45rem', fontSize: '1.2rem' }}>{post.title}</h3>
                        {post.details && (
                          <p className="text-text-muted" style={{ fontSize: '0.9rem', marginBottom: '0.9rem', lineHeight: 1.5 }}>
                            {post.details}
                          </p>
                        )}
                      </>
                    )}

                    {post.posterUrl && (
                      <img
                        src={post.posterUrl}
                        alt={post.title}
                        style={{
                          width: '100%',
                          maxHeight: '320px',
                          objectFit: 'cover',
                          borderRadius: '10px',
                          marginBottom: '1rem',
                          border: '1px solid var(--color-border)',
                        }}
                      />
                    )}

                    {/* Viewer Reactions + Organizer Moderation */}
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem', paddingBottom: '0.85rem', borderBottom: '1px solid var(--color-border)' }}>
                      {REACTION_TYPES.map((rx) => {
                        const isHidden = hiddenReacts.includes(rx.key);
                        if (isHidden && !isOrganizerOrAdmin) return null;
                        const count = post.reactions?.[rx.key] || 0;
                        return (
                          <div key={rx.key} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', opacity: isHidden ? 0.4 : 1 }}>
                            <button
                              type="button"
                              onClick={() => reactToRoomPost(activeRoom.id, post.id, rx.key)}
                              style={{
                                padding: '0.35rem 0.7rem',
                                borderRadius: '999px',
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid var(--color-border)',
                                color: '#fff',
                                cursor: 'pointer',
                                fontSize: '0.82rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.35rem',
                              }}
                            >
                              <span>{rx.emoji}</span>
                              <span>{rx.label}</span>
                              <strong className="font-mono text-gold">{count}</strong>
                            </button>
                            {isOrganizerOrAdmin && (
                              <>
                                <button
                                  type="button"
                                  title={isHidden ? 'Show reaction' : 'Hide reaction'}
                                  onClick={() => moderateRoomReaction(activeRoom.id, post.id, rx.key, 'hide')}
                                  style={{ background: 'none', border: 'none', color: 'var(--color-gold)', cursor: 'pointer', padding: '2px' }}
                                >
                                  {isHidden ? <Eye size={13} /> : <EyeOff size={13} />}
                                </button>
                                <button
                                  type="button"
                                  title="Remove reaction"
                                  onClick={() => moderateRoomReaction(activeRoom.id, post.id, rx.key, 'remove')}
                                  style={{ background: 'none', border: 'none', color: 'var(--color-rose)', cursor: 'pointer', padding: '2px' }}
                                >
                                  <Trash2 size={13} />
                                </button>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Viewer Comments */}
                    <form onSubmit={(e) => handleAddComment(e, post.id)} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                      <input
                        className="cb-input"
                        placeholder="Add a comment to this post..."
                        value={commentInputs[post.id] || ''}
                        onChange={(e) => setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))}
                      />
                      <button type="submit" className="btn btn-outline" style={{ padding: '0 0.95rem' }}>
                        <Send size={15} />
                      </button>
                    </form>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                      {visibleComments.map((c) => (
                        <div
                          key={c.id}
                          style={{
                            padding: '0.55rem 0.8rem',
                            borderRadius: '8px',
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid var(--color-border)',
                            fontSize: '0.84rem',
                            opacity: c.isHidden ? 0.45 : 1,
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                            <div>
                              <strong className="text-cyan">{c.author}</strong>
                              {c.isHidden && <span className="text-rose" style={{ fontSize: '0.7rem', marginLeft: '0.4rem' }}>[Hidden]</span>}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                              <span className="text-text-muted" style={{ fontSize: '0.72rem' }}>{c.time}</span>
                              {isOrganizerOrAdmin && (
                                <>
                                  <button
                                    type="button"
                                    title={c.isHidden ? 'Unhide comment' : 'Hide comment'}
                                    onClick={() => moderateRoomComment(activeRoom.id, post.id, c.id, c.isHidden ? 'unhide' : 'hide')}
                                    style={{ background: 'none', border: 'none', color: 'var(--color-gold)', cursor: 'pointer' }}
                                  >
                                    {c.isHidden ? <Eye size={13} /> : <EyeOff size={13} />}
                                  </button>
                                  <button
                                    type="button"
                                    title="Remove comment"
                                    onClick={() => moderateRoomComment(activeRoom.id, post.id, c.id, 'remove')}
                                    style={{ background: 'none', border: 'none', color: 'var(--color-rose)', cursor: 'pointer' }}
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                          <div style={{ color: '#e2e8f0', marginTop: '0.15rem' }}>{c.text}</div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="glass-panel" style={{ padding: '2.5rem', textAlign: 'center' }}>
            <p className="text-text-muted">No game rooms match your search. Create one!</p>
          </div>
        )}
      </div>

      {/* Create Game Room Modal */}
      <AnimatePresence>
        {showCreateRoom && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCreateRoom(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(4, 3, 12, 0.85)',
              backdropFilter: 'blur(8px)',
              zIndex: 1100,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
            }}
          >
            <motion.div
              initial={{ scale: 0.92, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel modal-card"
              style={{ width: '100%', maxWidth: '480px', position: 'relative' }}
            >
              <button
                onClick={() => setShowCreateRoom(false)}
                style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
              <h3 style={{ marginBottom: '0.75rem' }}>Create Organizer Game Room</h3>
              <div
                style={{
                  padding: '0.7rem 0.85rem',
                  borderRadius: '8px',
                  marginBottom: '0.9rem',
                  background: profile.role !== 'admin' && coinBalance < 100 ? 'rgba(251, 59, 127, 0.12)' : 'rgba(251, 191, 36, 0.1)',
                  border: `1px solid ${profile.role !== 'admin' && coinBalance < 100 ? 'rgba(251, 59, 127, 0.45)' : 'rgba(251, 191, 36, 0.35)'}`,
                  color: profile.role !== 'admin' && coinBalance < 100 ? 'var(--color-rose)' : 'var(--color-gold)',
                  fontSize: '0.8rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                }}
              >
                <AlertTriangle size={15} style={{ flexShrink: 0 }} />
                <span>You need at least <strong>100 Cron Coins</strong> in your wallet to create a Game Room.</span>
              </div>
              <form onSubmit={handleCreateRoom} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <input className="cb-input" placeholder="Room Name" value={roomName} onChange={(e) => setRoomName(e.target.value)} required />
                <select className="cb-select" value={roomGame} onChange={(e) => setRoomGame(e.target.value)}>
                  {selectableGames.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
                <input className="cb-input" type="url" placeholder="Live Stream Link (YouTube, Facebook Live, etc.)" value={roomLiveUrl} onChange={(e) => setRoomLiveUrl(e.target.value)} />
                <textarea className="cb-textarea" rows={2} placeholder="Room description & rules..." value={roomDesc} onChange={(e) => setRoomDesc(e.target.value)} />
                <button type="submit" className="btn btn-primary" disabled={profile.role !== 'admin' && coinBalance < 100}>
                  Launch Game Room
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default GameRooms;
