import React, { useState } from 'react';
import {
  ArrowLeft,
  BellPlus,
  Check,
  Edit3,
  Film,
  MapPin,
  PlaySquare,
  Plus,
  Share2,
  Users,
  X,
} from 'lucide-react';
import { Creator, ShortItem, VideoItem } from '../types/crew';
import { formatCompactCount } from '../data/seedData';
import { MediaArtwork } from './MediaArtwork';
import { CrewButton } from './CrewButton';
import { VideoCard } from './VideoCard';

interface CreatorsViewProps {
  creators: Creator[];
  videos: VideoItem[];
  shorts: ShortItem[];
  joinedCreatorIds: string[];
  currentUserId: string;
  selectedCreatorId: string | null;
  profileOnlyMode?: boolean;
  onSelectCreator: (creatorId: string | null) => void;
  onToggleCrew: (creatorId: string) => void;
  onWatchVideo: (videoId: string) => void;
  onOpenShort: (shortId: string) => void;
  onLikeVideo: (videoId: string) => void;
  onShareVideo: (video: VideoItem) => void;
  onShareCreator: (creator: Creator) => void;
  onOpenUpload: () => void;
  onSimulateJoin: () => void;
  onUpdateProfile: (updates: {
    name: string;
    handle: string;
    bio: string;
    location: string;
  }) => void;
}

export const CreatorsView: React.FC<CreatorsViewProps> = ({
  creators,
  videos,
  shorts,
  joinedCreatorIds,
  currentUserId,
  selectedCreatorId,
  profileOnlyMode = false,
  onSelectCreator,
  onToggleCrew,
  onWatchVideo,
  onOpenShort,
  onLikeVideo,
  onShareVideo,
  onShareCreator,
  onOpenUpload,
  onSimulateJoin,
  onUpdateProfile,
}) => {
  const [profileTab, setProfileTab] = useState<'videos' | 'shorts' | 'members' | 'joined'>('videos');
  const [directoryFilter, setDirectoryFilter] = useState<'all' | 'joined'>('all');
  const [isEditing, setIsEditing] = useState(false);

  const activeCreator = profileOnlyMode
    ? creators.find((c) => c.id === currentUserId) || creators[0]
    : selectedCreatorId
    ? creators.find((c) => c.id === selectedCreatorId) || null
    : null;

  const [editName, setEditName] = useState('');
  const [editHandle, setEditHandle] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editLocation, setEditLocation] = useState('');

  const startEditing = (creator: Creator) => {
    setEditName(creator.name);
    setEditHandle(creator.handle);
    setEditBio(creator.bio);
    setEditLocation(creator.location);
    setIsEditing(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: editName,
      handle: editHandle,
      bio: editBio,
      location: editLocation,
    });
    setIsEditing(false);
  };

  // Profile View (Single Creator or My Profile)
  if (activeCreator) {
    const isOwn = activeCreator.id === currentUserId;
    const isJoined = joinedCreatorIds.includes(activeCreator.id);
    const creatorVideos = videos.filter((v) => v.creatorId === activeCreator.id);
    const creatorShorts = shorts.filter((s) => s.creatorId === activeCreator.id);
    const joinedCreators = creators.filter((c) => joinedCreatorIds.includes(c.id));

    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 animate-fade-in">
        {!profileOnlyMode && (
          <button
            type="button"
            onClick={() => onSelectCreator(null)}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#62625B] dark:text-[#9A9A93] hover:text-[#111110] dark:hover:text-[#F4F4F1] mb-4 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            All creators
          </button>
        )}

        {/* Banner + Header */}
        <div className="bg-white dark:bg-[#141416] rounded-3xl overflow-hidden border border-[#E5E5E0] dark:border-[#242428]">
          <div className="h-36 sm:h-48 w-full relative overflow-hidden">
            <MediaArtwork
              alt={`${activeCreator.name} banner`}
              theme={activeCreator.bannerTheme}
              variant="banner"
            />
          </div>

          <div className="px-5 sm:px-8 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 sm:-mt-12 relative z-10">
              <div className="flex items-end gap-4">
                <div
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center text-white text-2xl sm:text-3xl font-display font-bold ring-4 ring-white dark:ring-[#141416] shadow-lg shrink-0"
                  style={{ backgroundColor: activeCreator.avatarColor }}
                >
                  {activeCreator.avatarInitials}
                </div>
                <div className="pb-1 min-w-0">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111110] dark:text-[#F4F4F1] tracking-tight truncate">
                    {activeCreator.name}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#62625B] dark:text-[#9A9A93]">
                    {activeCreator.handle} · {activeCreator.category}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isOwn ? (
                  <>
                    <button
                      type="button"
                      onClick={onSimulateJoin}
                      className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold bg-[#FF4D2D]/12 text-[#FF4D2D] hover:bg-[#FF4D2D]/20 transition-colors cursor-pointer"
                    >
                      <BellPlus className="w-4 h-4" />
                      Test New Member
                    </button>
                    <button
                      type="button"
                      onClick={onOpenUpload}
                      className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold bg-[#FF4D2D] text-white hover:bg-[#E63E20] transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Upload
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditing(activeCreator)}
                      className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-sm font-medium bg-[#ECECE7] dark:bg-[#232327] text-[#111110] dark:text-[#F4F4F1] hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                  </>
                ) : (
                  <>
                    <CrewButton
                      isJoined={isJoined}
                      creatorName={activeCreator.name}
                      onToggle={() => onToggleCrew(activeCreator.id)}
                    />
                    <button
                      type="button"
                      onClick={() => onShareCreator(activeCreator)}
                      className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-sm font-medium bg-[#ECECE7] dark:bg-[#232327] text-[#111110] dark:text-[#F4F4F1] hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      <Share2 className="w-4 h-4" />
                      Share
                    </button>
                  </>
                )}
              </div>
            </div>

            <p className="mt-4 max-w-2xl text-sm text-[#3F3F3A] dark:text-[#D4D4CE] leading-relaxed">
              {activeCreator.bio}
            </p>

            {/* Clean unboxed profile metrics */}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#62625B] dark:text-[#9A9A93] tabular-nums">
              <span>
                <strong className="text-[#111110] dark:text-[#F4F4F1] font-semibold">
                  {formatCompactCount(activeCreator.crewCount)}
                </strong>{' '}
                CREW members
              </span>
              <span>
                <strong className="text-[#111110] dark:text-[#F4F4F1] font-semibold">
                  {formatCompactCount(activeCreator.totalViews)}
                </strong>{' '}
                total views
              </span>
              <span>
                <strong className="text-[#111110] dark:text-[#F4F4F1] font-semibold">
                  {creatorVideos.length + creatorShorts.length}
                </strong>{' '}
                uploads
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {activeCreator.location}
              </span>
            </div>

            {/* Profile Tabs */}
            <div className="mt-6 flex items-center gap-6 border-b border-[#E5E5E0] dark:border-[#242428] overflow-x-auto no-scrollbar">
              {[
                { id: 'videos', label: `Videos (${creatorVideos.length})`, icon: PlaySquare },
                { id: 'shorts', label: `Shorts (${creatorShorts.length})`, icon: Film },
                {
                  id: 'members',
                  label: `CREW Members (${activeCreator.crewMembers.length})`,
                  icon: Users,
                },
                ...(isOwn
                  ? [
                      {
                        id: 'joined',
                        label: `Joined CREWs (${joinedCreators.length})`,
                        icon: Check,
                      },
                    ]
                  : []),
              ].map((t) => {
                const Icon = t.icon;
                const active = profileTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setProfileTab(t.id as typeof profileTab)}
                    className={`inline-flex items-center gap-1.5 pb-3 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#FF4D2D] text-[#111110] dark:text-[#F4F4F1]'
                        : 'border-transparent text-[#62625B] dark:text-[#9A9A93] hover:text-[#111110] dark:hover:text-[#F4F4F1]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Profile Edit Modal */}
        {isEditing && (
          <div
            className="fixed inset-0 z-[110] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
            onClick={() => setIsEditing(false)}
          >
            <form
              onSubmit={handleSaveEdit}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white dark:bg-[#141416] rounded-3xl border border-[#E5E5E0] dark:border-[#26262C] p-6 shadow-2xl space-y-4 animate-crew-pop"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#111110] dark:text-[#F4F4F1]">
                  Edit your profile
                </h2>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="p-1.5 rounded-full hover:bg-[#ECECE7] dark:hover:bg-[#232327] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div>
                <label className="text-xs font-medium text-[#62625B] dark:text-[#9A9A93]">
                  Channel name
                </label>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-[#F2F2EE] dark:bg-[#1E1E22] px-3.5 py-2.5 text-sm text-[#111110] dark:text-[#F4F4F1] focus:outline-none focus:ring-2 focus:ring-[#FF4D2D]"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#62625B] dark:text-[#9A9A93]">
                  Handle
                </label>
                <input
                  value={editHandle}
                  onChange={(e) => setEditHandle(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-[#F2F2EE] dark:bg-[#1E1E22] px-3.5 py-2.5 text-sm text-[#111110] dark:text-[#F4F4F1] focus:outline-none focus:ring-2 focus:ring-[#FF4D2D]"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#62625B] dark:text-[#9A9A93]">
                  Location
                </label>
                <input
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-[#F2F2EE] dark:bg-[#1E1E22] px-3.5 py-2.5 text-sm text-[#111110] dark:text-[#F4F4F1] focus:outline-none focus:ring-2 focus:ring-[#FF4D2D]"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#62625B] dark:text-[#9A9A93]">
                  Bio
                </label>
                <textarea
                  rows={3}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-[#F2F2EE] dark:bg-[#1E1E22] px-3.5 py-2.5 text-sm text-[#111110] dark:text-[#F4F4F1] focus:outline-none focus:ring-2 focus:ring-[#FF4D2D]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="rounded-full px-4 py-2 text-sm font-medium text-[#62625B] dark:text-[#9A9A93] hover:bg-[#ECECE7] dark:hover:bg-[#232327] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full px-5 py-2 text-sm font-semibold bg-[#FF4D2D] text-white hover:bg-[#E63E20] cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tab Contents */}
        <div className="mt-6">
          {profileTab === 'videos' && (
            creatorVideos.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-[#141416] rounded-2xl border border-[#E5E5E0] dark:border-[#242428]">
                <p className="text-sm text-[#62625B] dark:text-[#9A9A93]">
                  No videos uploaded yet.
                </p>
                {isOwn && (
                  <button
                    type="button"
                    onClick={onOpenUpload}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold bg-[#FF4D2D] text-white hover:bg-[#E63E20] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Upload your first video
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {creatorVideos.map((v) => (
                  <VideoCard
                    key={v.id}
                    video={v}
                    creator={activeCreator}
                    isJoined={isJoined}
                    isOwnCreator={isOwn}
                    onWatch={onWatchVideo}
                    onOpenCreator={() => {}}
                    onToggleCrew={onToggleCrew}
                    onLike={onLikeVideo}
                    onComment={onWatchVideo}
                    onShare={onShareVideo}
                  />
                ))}
              </div>
            )
          )}

          {profileTab === 'shorts' && (
            creatorShorts.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-[#141416] rounded-2xl border border-[#E5E5E0] dark:border-[#242428]">
                <p className="text-sm text-[#62625B] dark:text-[#9A9A93]">
                  No Shorts uploaded yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {creatorShorts.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onOpenShort(s.id)}
                    className="group relative aspect-[9/16] rounded-2xl overflow-hidden bg-black text-left cursor-pointer border border-[#E5E5E0] dark:border-[#242428]"
                  >
                    <MediaArtwork
                      src={s.mediaUrl}
                      alt={s.title}
                      theme={s.artworkTheme}
                      label={s.artworkLabel}
                      variant="vertical"
                      imageClassName="transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3">
                      <p className="text-xs font-semibold text-white line-clamp-2">
                        {s.title}
                      </p>
                      <p className="mt-1 text-[11px] text-white/75 tabular-nums">
                        {formatCompactCount(s.views)} views
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )
          )}

          {profileTab === 'members' && (
            <div className="bg-white dark:bg-[#141416] rounded-2xl border border-[#E5E5E0] dark:border-[#242428] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E5E5E0] dark:border-[#242428] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-semibold text-[#111110] dark:text-[#F4F4F1]">
                    CREW Members Roster
                  </h2>
                  <p className="text-xs text-[#62625B] dark:text-[#9A9A93] mt-0.5">
                    Free community members supporting {activeCreator.name} — showing recent joins of{' '}
                    <span className="tabular-nums font-medium">
                      {formatCompactCount(activeCreator.crewCount)}
                    </span>{' '}
                    total.
                  </p>
                </div>
                {isOwn && (
                  <button
                    type="button"
                    onClick={onSimulateJoin}
                    className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold bg-[#FF4D2D] text-white hover:bg-[#E63E20] cursor-pointer"
                  >
                    <BellPlus className="w-3.5 h-3.5" />
                    Simulate Join Alert
                  </button>
                )}
              </div>

              <div className="divide-y divide-[#ECECE7] dark:divide-[#222226]">
                {activeCreator.crewMembers.map((member) => (
                  <div
                    key={member.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center text-white text-xs font-bold"
                        style={{ backgroundColor: member.accentColor }}
                      >
                        {member.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#111110] dark:text-[#F4F4F1] truncate">
                          {member.name}{' '}
                          {member.isCurrentUser && (
                            <span className="text-xs font-medium text-[#FF4D2D]">(You)</span>
                          )}
                        </p>
                        <p className="text-xs text-[#62625B] dark:text-[#9A9A93] truncate">
                          {member.handle} · {member.role}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-[#62625B] dark:text-[#9A9A93] whitespace-nowrap shrink-0">
                      Joined {member.joinedAt}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {profileTab === 'joined' && isOwn && (
            joinedCreators.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-[#141416] rounded-2xl border border-[#E5E5E0] dark:border-[#242428]">
                <p className="text-sm text-[#62625B] dark:text-[#9A9A93]">
                  You haven&apos;t joined any creator&apos;s CREW yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {joinedCreators.map((c) => (
                  <div
                    key={c.id}
                    className="bg-white dark:bg-[#141416] rounded-2xl p-5 border border-[#E5E5E0] dark:border-[#242428] flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setProfileTab('videos');
                        onSelectCreator(c.id);
                      }}
                      className="flex items-center gap-3 min-w-0 text-left cursor-pointer"
                    >
                      <div
                        className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center text-white font-bold text-xs"
                        style={{ backgroundColor: c.avatarColor }}
                      >
                        {c.avatarInitials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#111110] dark:text-[#F4F4F1] truncate">
                          {c.name}
                        </p>
                        <p className="text-xs text-[#FF4D2D] tabular-nums">
                          {formatCompactCount(c.crewCount)} CREW
                        </p>
                      </div>
                    </button>
                    <CrewButton
                      isJoined={true}
                      creatorName={c.name}
                      onToggle={() => onToggleCrew(c.id)}
                      size="sm"
                    />
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>
    );
  }

  // Creators Directory View
  const listedCreators = creators.filter((c) => {
    if (c.isCurrentUser) return false;
    if (directoryFilter === 'joined') return joinedCreatorIds.includes(c.id);
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111110] dark:text-[#F4F4F1]">
            Discover Creators
          </h1>
          <p className="text-sm text-[#62625B] dark:text-[#9A9A93] mt-1">
            Join a creator&apos;s CREW for free — follow uploads, unlock community rosters, and notify creators when you join.
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-[#ECECE7] dark:bg-[#19191D] self-start">
          <button
            type="button"
            onClick={() => setDirectoryFilter('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              directoryFilter === 'all'
                ? 'bg-white dark:bg-[#27272D] text-[#111110] dark:text-[#F4F4F1] shadow-sm'
                : 'text-[#62625B] dark:text-[#9A9A93]'
            }`}
          >
            All Creators
          </button>
          <button
            type="button"
            onClick={() => setDirectoryFilter('joined')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
              directoryFilter === 'joined'
                ? 'bg-white dark:bg-[#27272D] text-[#111110] dark:text-[#F4F4F1] shadow-sm'
                : 'text-[#62625B] dark:text-[#9A9A93]'
            }`}
          >
            My CREWs ({joinedCreatorIds.length})
          </button>
        </div>
      </div>

      {listedCreators.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-[#141416] rounded-3xl border border-[#E5E5E0] dark:border-[#242428]">
          <p className="text-sm text-[#62625B] dark:text-[#9A9A93]">
            You haven&apos;t joined any creator&apos;s CREW yet. Switch to All Creators to explore.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {listedCreators.map((creator) => {
            const isJoined = joinedCreatorIds.includes(creator.id);
            const uploadCount =
              videos.filter((v) => v.creatorId === creator.id).length +
              shorts.filter((s) => s.creatorId === creator.id).length;

            return (
              <article
                key={creator.id}
                className="group bg-white dark:bg-[#141416] rounded-2xl overflow-hidden border border-[#E5E5E0] dark:border-[#242428] flex flex-col transition-colors hover:border-[#CBCBC3] dark:hover:border-[#34343B]"
              >
                <div
                  onClick={() => {
                    setProfileTab('videos');
                    onSelectCreator(creator.id);
                  }}
                  className="h-24 w-full cursor-pointer overflow-hidden"
                >
                  <MediaArtwork
                    alt={`${creator.name} banner`}
                    theme={creator.bannerTheme}
                    variant="banner"
                  />
                </div>

                <div className="px-5 pb-5 flex flex-col flex-1">
                  <div className="flex items-end justify-between gap-2 -mt-7 relative z-10">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileTab('videos');
                        onSelectCreator(creator.id);
                      }}
                      className="w-14 h-14 rounded-full flex items-center justify-center text-white text-lg font-display font-bold ring-4 ring-white dark:ring-[#141416] cursor-pointer"
                      style={{ backgroundColor: creator.avatarColor }}
                    >
                      {creator.avatarInitials}
                    </button>

                    <CrewButton
                      isJoined={isJoined}
                      creatorName={creator.name}
                      onToggle={() => onToggleCrew(creator.id)}
                      size="sm"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileTab('videos');
                      onSelectCreator(creator.id);
                    }}
                    className="mt-3 text-left cursor-pointer"
                  >
                    <h2 className="font-display text-lg font-bold text-[#111110] dark:text-[#F4F4F1] group-hover:text-[#FF4D2D] transition-colors">
                      {creator.name}
                    </h2>
                    <p className="text-xs text-[#62625B] dark:text-[#9A9A93]">
                      {creator.handle} · {creator.category} · {creator.location}
                    </p>
                  </button>

                  <p className="mt-2.5 text-sm text-[#464641] dark:text-[#C8C8C2] line-clamp-2 leading-relaxed">
                    {creator.bio}
                  </p>

                  <div className="mt-auto pt-4 flex items-center justify-between text-xs text-[#62625B] dark:text-[#9A9A93] tabular-nums border-t border-[#ECECE7] dark:border-[#222226]">
                    <span className="font-semibold text-[#FF4D2D]">
                      {formatCompactCount(creator.crewCount)} CREW
                    </span>
                    <span>
                      {uploadCount} uploads · {formatCompactCount(creator.totalViews)} views
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
