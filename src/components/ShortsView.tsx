import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Heart,
  MessageCircle,
  Music2,
  Pause,
  Play,
  Send,
  Share2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Creator, ShortItem } from '../types/crew';
import { formatCompactCount } from '../data/seedData';
import { MediaArtwork } from './MediaArtwork';
import { CrewButton } from './CrewButton';

interface ShortsViewProps {
  shorts: ShortItem[];
  creators: Creator[];
  joinedCreatorIds: string[];
  currentUserId: string;
  initialShortId?: string | null;
  onToggleCrew: (creatorId: string) => void;
  onToggleLike: (shortId: string) => void;
  onAddComment: (shortId: string, text: string) => void;
  onShare: (short: ShortItem) => void;
  onOpenCreator: (creatorId: string) => void;
}

export const ShortsView: React.FC<ShortsViewProps> = ({
  shorts,
  creators,
  joinedCreatorIds,
  currentUserId,
  initialShortId,
  onToggleCrew,
  onToggleLike,
  onAddComment,
  onShare,
  onOpenCreator,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [commentsOpenFor, setCommentsOpenFor] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [heartBurstId, setHeartBurstId] = useState<string | null>(null);

  // Jump to initialShortId if passed
  useEffect(() => {
    if (!initialShortId || !containerRef.current) return;
    const idx = shorts.findIndex((s) => s.id === initialShortId);
    if (idx >= 0) {
      setActiveIndex(idx);
      const child = containerRef.current.children[idx] as HTMLElement | undefined;
      child?.scrollIntoView({ behavior: 'auto' });
    }
  }, [initialShortId, shorts]);

  // Reset playback state when switching active short
  useEffect(() => {
    setProgress(0);
    setIsPaused(false);
  }, [activeIndex]);

  // Progress bar ticker
  useEffect(() => {
    if (isPaused || commentsOpenFor) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 1.2));
    }, 180);
    return () => window.clearInterval(timer);
  }, [isPaused, commentsOpenFor]);

  // Observe visible short while scrolling/swiping
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handleScroll = () => {
      const height = el.clientHeight;
      if (height <= 0) return;
      const idx = Math.round(el.scrollTop / height);
      if (idx !== activeIndex && idx >= 0 && idx < shorts.length) {
        setActiveIndex(idx);
      }
    };
    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, [activeIndex, shorts.length]);

  const scrollToIndex = (index: number) => {
    const clamped = Math.max(0, Math.min(shorts.length - 1, index));
    if (!containerRef.current) return;
    const child = containerRef.current.children[clamped] as HTMLElement | undefined;
    child?.scrollIntoView({ behavior: 'smooth' });
    setActiveIndex(clamped);
  };

  // Keyboard ArrowUp / ArrowDown support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (commentsOpenFor) {
        if (e.key === 'Escape') setCommentsOpenFor(null);
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        scrollToIndex(activeIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        scrollToIndex(activeIndex - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const activeCommentsShort = shorts.find((s) => s.id === commentsOpenFor) || null;

  const handleDoubleTapLike = (short: ShortItem) => {
    if (!short.likedByMe) {
      onToggleLike(short.id);
    }
    setHeartBurstId(short.id);
    window.setTimeout(() => setHeartBurstId(null), 780);
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommentsShort || !commentText.trim()) return;
    onAddComment(activeCommentsShort.id, commentText);
    setCommentText('');
  };

  return (
    <div className="relative w-full h-[calc(100dvh-60px-68px)] md:h-[calc(100dvh-64px)] flex items-center justify-center bg-[#09090B]">
      {/* Scroll-snap vertical viewport */}
      <div
        ref={containerRef}
        className="w-full h-full overflow-y-auto snap-y snap-mandatory no-scrollbar"
      >
        {shorts.map((short, idx) => {
          const creator = creators.find((c) => c.id === short.creatorId) || creators[0];
          const isJoined = joinedCreatorIds.includes(creator.id);
          const isOwnCreator = creator.id === currentUserId;
          const isActive = idx === activeIndex;

          return (
            <section
              key={short.id}
              className="snap-start snap-always relative w-full h-full flex items-center justify-center px-0 md:px-6 md:py-4"
            >
              <div className="relative w-full h-full md:h-full md:w-auto md:aspect-[9/16] md:max-w-[460px] md:rounded-3xl overflow-hidden bg-black shadow-2xl">
                {/* Media Layer (tap to pause, double-tap to like) */}
                <div
                  onClick={() => setIsPaused((p) => !p)}
                  onDoubleClick={() => handleDoubleTapLike(short)}
                  className="absolute inset-0 cursor-pointer select-none"
                >
                  <MediaArtwork
                    src={short.mediaUrl}
                    alt={short.title}
                    theme={short.artworkTheme}
                    label={short.artworkLabel}
                    sublabel={short.artworkSublabel}
                    variant="vertical"
                    imageClassName={
                      isActive && !isPaused ? 'animate-ken-burns' : 'animate-ken-burns-paused'
                    }
                  />
                </div>

                {/* Top contrast scrim & mute button */}
                <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/60 to-transparent pointer-events-none" />
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
                  <span className="text-xs font-medium tracking-wide text-white/90">
                    Shorts · {idx + 1} / {shorts.length}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsMuted((m) => !m);
                    }}
                    aria-label={isMuted ? 'Unmute Short' : 'Mute Short'}
                    className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/60 transition-colors cursor-pointer"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>

                {/* Center paused play icon */}
                {isPaused && isActive && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-16 h-16 rounded-full bg-black/50 backdrop-blur-md text-white flex items-center justify-center">
                      <Play className="w-7 h-7 ml-1 fill-current" />
                    </div>
                  </div>
                )}

                {/* Double-tap heart burst */}
                {heartBurstId === short.id && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                    <Heart className="w-24 h-24 text-[#FF4D2D] fill-current drop-shadow-2xl animate-heart-burst" />
                  </div>
                )}

                {/* Bottom contrast scrim */}
                <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-black/90 via-black/45 to-transparent pointer-events-none" />

                {/* Right-side vertical interaction rail */}
                <div className="absolute right-3 bottom-24 z-10 flex flex-col items-center gap-4">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleLike(short.id);
                    }}
                    className="flex flex-col items-center gap-1 cursor-pointer group"
                    aria-label={short.likedByMe ? 'Unlike Short' : 'Like Short'}
                  >
                    <div
                      className={`w-12 h-12 rounded-full backdrop-blur-md flex items-center justify-center transition-transform active:scale-90 ${
                        short.likedByMe
                          ? 'bg-[#FF4D2D] text-white'
                          : 'bg-black/40 text-white group-hover:bg-black/60'
                      }`}
                    >
                      <Heart className={`w-5 h-5 ${short.likedByMe ? 'fill-current' : ''}`} />
                    </div>
                    <span className="text-[11px] font-semibold text-white tabular-nums drop-shadow">
                      {formatCompactCount(short.likes)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCommentsOpenFor(short.id);
                    }}
                    className="flex flex-col items-center gap-1 cursor-pointer group"
                    aria-label="Open Short comments"
                  >
                    <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center group-hover:bg-black/60 transition-transform active:scale-90">
                      <MessageCircle className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold text-white tabular-nums drop-shadow">
                      {short.comments.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onShare(short);
                    }}
                    className="flex flex-col items-center gap-1 cursor-pointer group"
                    aria-label="Share Short"
                  >
                    <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center group-hover:bg-black/60 transition-transform active:scale-90">
                      <Share2 className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold text-white tabular-nums drop-shadow">
                      {formatCompactCount(short.shares)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsPaused((p) => !p);
                    }}
                    className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/60 transition-colors cursor-pointer"
                    aria-label={isPaused ? 'Play Short' : 'Pause Short'}
                  >
                    {isPaused ? (
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    ) : (
                      <Pause className="w-4 h-4 fill-current" />
                    )}
                  </button>
                </div>

                {/* Bottom creator info & JOIN CREW */}
                <div className="absolute left-4 right-20 bottom-6 z-10 text-white">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenCreator(creator.id);
                      }}
                      className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-white text-xs font-bold border border-white/30 cursor-pointer"
                      style={{ backgroundColor: creator.avatarColor }}
                    >
                      {creator.avatarInitials}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenCreator(creator.id);
                      }}
                      className="text-left min-w-0 cursor-pointer"
                    >
                      <p className="text-sm font-semibold leading-tight hover:underline truncate">
                        {creator.name}
                      </p>
                      <p className="text-[11px] text-white/80 tabular-nums">
                        {formatCompactCount(creator.crewCount)} CREW
                      </p>
                    </button>

                    {!isOwnCreator && (
                      <CrewButton
                        isJoined={isJoined}
                        creatorName={creator.name}
                        onToggle={() => onToggleCrew(creator.id)}
                        size="sm"
                        variant="overlay"
                      />
                    )}
                  </div>

                  <h2 className="mt-3 font-display text-base font-semibold leading-snug text-white drop-shadow">
                    {short.title}
                  </h2>
                  <p className="mt-1 text-xs text-white/80 line-clamp-2 leading-relaxed">
                    {short.caption}
                  </p>
                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-white/75 truncate">
                    <Music2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{short.soundLabel}</span>
                  </div>
                </div>

                {/* Animated thin progress bar at bottom edge */}
                <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20 z-20">
                  <div
                    className="h-full bg-[#FF4D2D] transition-all duration-150 ease-linear"
                    style={{ width: isActive ? `${progress}%` : '0%' }}
                  />
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Desktop floating up/down navigation buttons */}
      <div className="hidden md:flex flex-col gap-2.5 fixed right-8 top-1/2 -translate-y-1/2 z-30">
        <button
          type="button"
          onClick={() => scrollToIndex(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="Previous Short"
          className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-30 text-white backdrop-blur-md flex items-center justify-center transition-all cursor-pointer"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => scrollToIndex(activeIndex + 1)}
          disabled={activeIndex === shorts.length - 1}
          aria-label="Next Short"
          className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-30 text-white backdrop-blur-md flex items-center justify-center transition-all cursor-pointer"
        >
          <ChevronDown className="w-5 h-5" />
        </button>
      </div>

      {/* Slide-up Comments Sheet */}
      {activeCommentsShort && (
        <div
          className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-xs flex items-end md:items-center justify-center animate-fade-in"
          onClick={() => setCommentsOpenFor(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[75vh] bg-white dark:bg-[#141416] rounded-t-3xl md:rounded-3xl border border-[#E5E5E0] dark:border-[#26262C] flex flex-col overflow-hidden animate-slide-up shadow-2xl"
          >
            <div className="w-10 h-1 rounded-full bg-[#D4D4CE] dark:bg-[#32323A] mx-auto mt-2.5 md:hidden" />
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E5E5E0] dark:border-[#242428]">
              <h3 className="font-display text-base font-semibold text-[#111110] dark:text-[#F4F4F1] tabular-nums">
                Comments ({activeCommentsShort.comments.length})
              </h3>
              <button
                type="button"
                onClick={() => setCommentsOpenFor(null)}
                aria-label="Close comments"
                className="p-1.5 rounded-full text-[#62625B] dark:text-[#9A9A93] hover:bg-[#ECECE7] dark:hover:bg-[#232327] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 crew-scroll">
              {activeCommentsShort.comments.length === 0 ? (
                <p className="text-sm text-[#62625B] dark:text-[#9A9A93] text-center py-8">
                  Be the first to comment on this Short.
                </p>
              ) : (
                activeCommentsShort.comments.map((c) => (
                  <div key={c.id} className="flex items-start gap-3">
                    <div
                      className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-white text-[11px] font-bold"
                      style={{ backgroundColor: c.authorColor }}
                    >
                      {c.authorInitials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-semibold text-[#111110] dark:text-[#F4F4F1]">
                          {c.authorName}
                        </span>
                        <span className="text-[#62625B] dark:text-[#9A9A93]">
                          {c.createdAt}
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm text-[#31312D] dark:text-[#DFDFDA]">
                        {c.text}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleSubmitComment}
              className="p-4 border-t border-[#E5E5E0] dark:border-[#242428] flex items-center gap-2 pb-safe"
            >
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 min-w-0 rounded-full bg-[#F2F2EE] dark:bg-[#1E1E22] px-4 py-2.5 text-sm text-[#111110] dark:text-[#F4F4F1] placeholder:text-[#86867E] focus:outline-none focus:ring-2 focus:ring-[#FF4D2D]"
              />
              <button
                type="submit"
                disabled={!commentText.trim()}
                aria-label="Send comment"
                className="w-10 h-10 rounded-full bg-[#FF4D2D] text-white flex items-center justify-center disabled:opacity-40 hover:bg-[#E63E20] transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
