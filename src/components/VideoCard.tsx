import React from 'react';
import { Heart, MessageCircle, Play, Share2 } from 'lucide-react';
import { Creator, VideoItem } from '../types/crew';
import { formatCompactCount } from '../data/seedData';
import { MediaArtwork } from './MediaArtwork';
import { CrewButton } from './CrewButton';

interface VideoCardProps {
  video: VideoItem;
  creator: Creator;
  isJoined: boolean;
  isOwnCreator: boolean;
  onWatch: (videoId: string) => void;
  onOpenCreator: (creatorId: string) => void;
  onToggleCrew: (creatorId: string) => void;
  onLike: (videoId: string) => void;
  onComment: (videoId: string) => void;
  onShare: (video: VideoItem) => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({
  video,
  creator,
  isJoined,
  isOwnCreator,
  onWatch,
  onOpenCreator,
  onToggleCrew,
  onLike,
  onComment,
  onShare,
}) => {
  return (
    <article className="group flex flex-col bg-white dark:bg-[#141416] rounded-2xl overflow-hidden border border-[#E5E5E0] dark:border-[#242428] transition-colors duration-200 hover:border-[#CBCBC3] dark:hover:border-[#34343B]">
      {/* Thumbnail */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onWatch(video.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onWatch(video.id);
          }
        }}
        className="relative aspect-video w-full overflow-hidden bg-[#18181B] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D]"
      >
        <MediaArtwork
          src={video.thumbnailUrl}
          alt={video.title}
          theme={video.artworkTheme}
          label={video.artworkLabel}
          sublabel={video.artworkSublabel}
          imageClassName="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />

        {/* Subtle play hover scrim */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-200 flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-white/95 text-[#111110] flex items-center justify-center shadow-lg opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200">
            <Play className="w-5 h-5 ml-0.5 fill-current" />
          </div>
        </div>

        {/* Duration timestamp */}
        <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-sm text-white text-[11px] font-mono tabular-nums font-medium">
          {video.duration}
        </span>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1 gap-3">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => onOpenCreator(creator.id)}
            className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center text-white text-xs font-bold tracking-wide cursor-pointer hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D]"
            style={{ backgroundColor: creator.avatarColor }}
            aria-label={`Open ${creator.name}'s profile`}
          >
            {creator.avatarInitials}
          </button>

          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => onWatch(video.id)}
              className="text-left block w-full cursor-pointer"
            >
              <h3 className="font-display text-[15px] font-semibold leading-snug text-[#111110] dark:text-[#F4F4F1] line-clamp-2 group-hover:text-[#FF4D2D] transition-colors">
                {video.title}
              </h3>
            </button>

            {/* Unboxed metadata row (zero-pill discipline) */}
            <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#62625B] dark:text-[#9A9A93]">
              <button
                type="button"
                onClick={() => onOpenCreator(creator.id)}
                className="font-medium text-[#111110] dark:text-[#E4E4E0] hover:underline cursor-pointer"
              >
                {creator.name}
              </button>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-medium text-[#FF4D2D]">
                {formatCompactCount(creator.crewCount)} CREW
              </span>
            </div>

            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#62625B] dark:text-[#9A9A93] tabular-nums">
              <span>{formatCompactCount(video.views)} views</span>
              <span aria-hidden="true">·</span>
              <span>{video.uploadedAt}</span>
              <span aria-hidden="true">·</span>
              <span>{video.category}</span>
            </div>
          </div>
        </div>

        {/* Action row */}
        <div className="mt-auto pt-3 border-t border-[#ECECE7] dark:border-[#222226] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onLike(video.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium tabular-nums transition-colors cursor-pointer min-h-[34px] ${
                video.likedByMe
                  ? 'text-[#FF4D2D] bg-[#FF4D2D]/10'
                  : 'text-[#62625B] dark:text-[#9A9A93] hover:bg-[#F2F2EE] dark:hover:bg-[#202024] hover:text-[#111110] dark:hover:text-[#F4F4F1]'
              }`}
              aria-label={video.likedByMe ? 'Unlike video' : 'Like video'}
            >
              <Heart className={`w-3.5 h-3.5 ${video.likedByMe ? 'fill-current' : ''}`} />
              <span>{formatCompactCount(video.likes)}</span>
            </button>

            <button
              type="button"
              onClick={() => onComment(video.id)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium tabular-nums text-[#62625B] dark:text-[#9A9A93] hover:bg-[#F2F2EE] dark:hover:bg-[#202024] hover:text-[#111110] dark:hover:text-[#F4F4F1] transition-colors cursor-pointer min-h-[34px]"
              aria-label="Open comments"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{video.comments.length}</span>
            </button>

            <button
              type="button"
              onClick={() => onShare(video)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#62625B] dark:text-[#9A9A93] hover:bg-[#F2F2EE] dark:hover:bg-[#202024] hover:text-[#111110] dark:hover:text-[#F4F4F1] transition-colors cursor-pointer min-h-[34px]"
              aria-label="Share video"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {!isOwnCreator && (
            <CrewButton
              isJoined={isJoined}
              creatorName={creator.name}
              onToggle={() => onToggleCrew(creator.id)}
              size="sm"
            />
          )}
        </div>
      </div>
    </article>
  );
};
