import React, { useEffect, useState } from 'react';
import {
  Heart,
  MessageCircle,
  Pause,
  Play,
  Send,
  Share2,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Creator, VideoItem } from '../types/crew';
import { formatCompactCount } from '../data/seedData';
import { MediaArtwork } from './MediaArtwork';
import { CrewButton } from './CrewButton';

interface VideoPlayerModalProps {
  video: VideoItem;
  creator: Creator;
  allCreators: Creator[];
  relatedVideos: VideoItem[];
  joinedCreatorIds: string[];
  currentUserId: string;
  onClose: () => void;
  onWatchVideo: (videoId: string) => void;
  onOpenCreator: (creatorId: string) => void;
  onToggleCrew: (creatorId: string) => void;
  onToggleLike: (videoId: string) => void;
  onAddComment: (videoId: string, text: string) => void;
  onDeleteComment: (videoId: string, commentId: string) => void;
  onLikeComment: (videoId: string, commentId: string) => void;
  onShare: (video: VideoItem) => void;
}

const formatTime = (seconds: number): string => {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
};

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
  video,
  creator,
  allCreators,
  relatedVideos,
  joinedCreatorIds,
  currentUserId,
  onClose,
  onWatchVideo,
  onOpenCreator,
  onToggleCrew,
  onToggleLike,
  onAddComment,
  onDeleteComment,
  onLikeComment,
  onShare,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(8);
  const [commentText, setCommentText] = useState('');

  // Reset playback when switching videos
  useEffect(() => {
    setIsPlaying(true);
    setProgress(0);
  }, [video.id]);

  // Smooth simulated playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 0.5));
    }, 350);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  // Escape to close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const currentSeconds = (progress / 100) * video.durationSeconds;
  const isJoined = joinedCreatorIds.includes(creator.id);
  const isOwnCreator = creator.id === currentUserId;

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(video.id, commentText);
    setCommentText('');
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-0 sm:p-4 lg:p-8 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl bg-[#F7F7F5] dark:bg-[#0E0E10] sm:rounded-3xl border-0 sm:border border-[#E5E5E0] dark:border-[#242428] overflow-hidden shadow-2xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5 bg-white dark:bg-[#141416] border-b border-[#E5E5E0] dark:border-[#242428]">
          <div className="min-w-0 flex items-center gap-2 text-xs text-[#62625B] dark:text-[#9A9A93]">
            <span className="font-semibold text-[#111110] dark:text-[#F4F4F1] truncate">
              {video.title}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close player"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#62625B] dark:text-[#9A9A93] hover:bg-[#ECECE7] dark:hover:bg-[#232327] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
          {/* Left: Video Player + Details + Comments */}
          <div className="lg:col-span-8 flex flex-col">
            {/* Cinema Frame */}
            <div className="relative aspect-video bg-black overflow-hidden select-none">
              <div
                onClick={() => setIsPlaying((p) => !p)}
                className="w-full h-full cursor-pointer"
              >
                <MediaArtwork
                  src={video.thumbnailUrl}
                  alt={video.title}
                  theme={video.artworkTheme}
                  label={video.artworkLabel}
                  sublabel={video.artworkSublabel}
                  imageClassName={isPlaying ? 'animate-ken-burns' : 'animate-ken-burns-paused'}
                />
              </div>

              {/* Pause indicator overlay */}
              {!isPlaying && (
                <button
                  type="button"
                  onClick={() => setIsPlaying(true)}
                  aria-label="Resume playback"
                  className="absolute inset-0 bg-black/30 flex items-center justify-center cursor-pointer"
                >
                  <div className="w-16 h-16 rounded-full bg-white/95 text-[#111110] flex items-center justify-center shadow-2xl">
                    <Play className="w-7 h-7 ml-1 fill-current" />
                  </div>
                </button>
              )}

              {/* Bottom player controls */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-4 pt-10 pb-3">
                {/* Scrub bar */}
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={0.5}
                  value={progress}
                  onChange={(e) => setProgress(Number(e.target.value))}
                  aria-label="Video playback progress"
                  className="w-full accent-[#FF4D2D] h-1.5 bg-white/25 rounded-full cursor-pointer"
                />

                <div className="mt-2 flex items-center justify-between text-white">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                      className="p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 fill-current" />
                      ) : (
                        <Play className="w-4 h-4 fill-current" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsMuted((m) => !m)}
                      aria-label={isMuted ? 'Unmute' : 'Mute'}
                      className="p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
                    >
                      {isMuted ? (
                        <VolumeX className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                    <span className="text-xs font-mono tabular-nums text-white/90">
                      {formatTime(currentSeconds)} / {video.duration}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-white/75">
                    {isPlaying ? 'Playing' : 'Paused'} · HD
                  </span>
                </div>
              </div>
            </div>

            {/* Video Metadata & Creator Row */}
            <div className="p-4 sm:p-6 bg-white dark:bg-[#141416] border-b border-[#E5E5E0] dark:border-[#242428]">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111110] dark:text-[#F4F4F1] leading-snug text-balance">
                {video.title}
              </h2>

              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-[#62625B] dark:text-[#9A9A93] tabular-nums">
                <span>{formatCompactCount(video.views)} views</span>
                <span aria-hidden="true">·</span>
                <span>{video.uploadedAt}</span>
                <span aria-hidden="true">·</span>
                <span>{video.category}</span>
              </div>

              {/* Creator Bar + Actions */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenCreator(creator.id);
                    }}
                    className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center text-white font-bold text-sm cursor-pointer"
                    style={{ backgroundColor: creator.avatarColor }}
                  >
                    {creator.avatarInitials}
                  </button>
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenCreator(creator.id);
                      }}
                      className="text-sm font-semibold text-[#111110] dark:text-[#F4F4F1] hover:underline cursor-pointer truncate block"
                    >
                      {creator.name}
                    </button>
                    <p className="text-xs tabular-nums text-[#FF4D2D] font-medium">
                      {formatCompactCount(creator.crewCount)} CREW members
                    </p>
                  </div>

                  {!isOwnCreator && (
                    <div className="ml-2">
                      <CrewButton
                        isJoined={isJoined}
                        creatorName={creator.name}
                        onToggle={() => onToggleCrew(creator.id)}
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleLike(video.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                      video.likedByMe
                        ? 'bg-[#FF4D2D]/15 text-[#FF4D2D]'
                        : 'bg-[#ECECE7] dark:bg-[#222226] text-[#111110] dark:text-[#F4F4F1] hover:bg-[#E1E1DA] dark:hover:bg-[#2C2C32]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${video.likedByMe ? 'fill-current' : ''}`} />
                    {formatCompactCount(video.likes)}
                  </button>

                  <button
                    type="button"
                    onClick={() => onShare(video)}
                    className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold bg-[#ECECE7] dark:bg-[#222226] text-[#111110] dark:text-[#F4F4F1] hover:bg-[#E1E1DA] dark:hover:bg-[#2C2C32] transition-colors cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                    Share
                  </button>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#464641] dark:text-[#C8C8C2]">
                {video.description}
              </p>

              {/* Interactive Chapters */}
              {video.chapters.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {video.chapters.map((chap) => (
                    <button
                      key={chap.time}
                      type="button"
                      onClick={() => {
                        setProgress(chap.percent);
                        setIsPlaying(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#F2F2EE] dark:bg-[#1E1E22] px-3 py-1.5 text-xs hover:bg-[#E5E5DF] dark:hover:bg-[#28282E] transition-colors cursor-pointer"
                    >
                      <span className="font-mono text-[#FF4D2D] tabular-nums">{chap.time}</span>
                      <span className="text-[#353530] dark:text-[#DCDCD6]">{chap.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Comments Section */}
            <div className="p-4 sm:p-6">
              <div className="flex items-center gap-2 mb-4">
                <MessageCircle className="w-4 h-4 text-[#62625B] dark:text-[#9A9A93]" />
                <h3 className="font-display text-base font-semibold text-[#111110] dark:text-[#F4F4F1] tabular-nums">
                  {video.comments.length} Comments
                </h3>
              </div>

              <form onSubmit={handleSubmitComment} className="flex items-center gap-2.5 mb-6">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 min-w-0 rounded-full bg-white dark:bg-[#18181B] border border-[#E5E5E0] dark:border-[#2A2A30] px-4 py-2.5 text-sm text-[#111110] dark:text-[#F4F4F1] placeholder:text-[#86867E] focus:outline-none focus:ring-2 focus:ring-[#FF4D2D]"
                />
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#FF4D2D] text-white disabled:opacity-40 hover:bg-[#E63E20] transition-colors cursor-pointer shrink-0"
                  aria-label="Post comment"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

              <div className="space-y-4">
                {video.comments.length === 0 ? (
                  <p className="text-sm text-[#62625B] dark:text-[#9A9A93] py-4">
                    No comments yet. Start the conversation below.
                  </p>
                ) : (
                  video.comments.map((c) => (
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
                        <p className="mt-1 text-sm text-[#31312D] dark:text-[#DFDFDA] leading-relaxed">
                          {c.text}
                        </p>
                        <div className="mt-1.5 flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onLikeComment(video.id, c.id)}
                            className={`inline-flex items-center gap-1 text-xs tabular-nums cursor-pointer ${
                              c.likedByMe
                                ? 'text-[#FF4D2D] font-semibold'
                                : 'text-[#62625B] dark:text-[#9A9A93] hover:text-[#111110] dark:hover:text-[#F4F4F1]'
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${c.likedByMe ? 'fill-current' : ''}`} />
                            {c.likes}
                          </button>
                          {c.isCurrentUser && (
                            <button
                              type="button"
                              onClick={() => onDeleteComment(video.id, c.id)}
                              className="inline-flex items-center gap-1 text-xs text-[#62625B] dark:text-[#9A9A93] hover:text-red-500 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right: Up Next Rail */}
          <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#E5E5E0] dark:border-[#242428] p-4 sm:p-5 bg-[#F2F2EE] dark:bg-[#111113]">
            <h3 className="font-display text-sm font-semibold text-[#111110] dark:text-[#F4F4F1] mb-4">
              Up next
            </h3>
            <div className="space-y-3">
              {relatedVideos.map((rv) => {
                const rvCreator = allCreators.find((c) => c.id === rv.creatorId);
                return (
                  <button
                    key={rv.id}
                    type="button"
                    onClick={() => onWatchVideo(rv.id)}
                    className="w-full flex gap-3 text-left group cursor-pointer rounded-xl p-1.5 hover:bg-white dark:hover:bg-[#1A1A1E] transition-colors"
                  >
                    <div className="relative w-32 aspect-video rounded-lg overflow-hidden shrink-0 bg-[#18181B]">
                      <MediaArtwork
                        src={rv.thumbnailUrl}
                        alt={rv.title}
                        theme={rv.artworkTheme}
                        label={rv.artworkLabel}
                      />
                      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/75 text-white text-[10px] font-mono tabular-nums">
                        {rv.duration}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1 py-0.5">
                      <p className="text-xs font-semibold text-[#111110] dark:text-[#F4F4F1] line-clamp-2 group-hover:text-[#FF4D2D] transition-colors leading-snug">
                        {rv.title}
                      </p>
                      <p className="mt-1 text-[11px] text-[#62625B] dark:text-[#9A9A93] truncate">
                        {rvCreator?.name || 'Creator'}
                      </p>
                      <p className="text-[11px] text-[#62625B] dark:text-[#9A9A93] tabular-nums">
                        {formatCompactCount(rv.views)} views
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
