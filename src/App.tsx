import React, { useMemo, useState } from 'react';
import {
  Bell,
  Clock,
  Compass,
  Film,
  Flame,
  Heart,
  Home,
  Moon,
  Play,
  Plus,
  Search,
  Share2,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react';
import { useCrewStore } from './hooks/useCrewStore';
import { formatCompactCount } from './data/seedData';
import {
  CrewNotification,
  HomeFilter,
  TabId,
  VideoCategory,
} from './types/crew';
import { MediaArtwork } from './components/MediaArtwork';
import { CrewButton } from './components/CrewButton';
import { VideoCard } from './components/VideoCard';
import { VideoPlayerModal } from './components/VideoPlayerModal';
import { ShortsView } from './components/ShortsView';
import { CreatorsView } from './components/CreatorsView';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { UploadModal } from './components/UploadModal';
import { ShareToast } from './components/ShareToast';

const CATEGORIES: VideoCategory[] = [
  'All',
  'Cinema',
  'Music',
  'Outdoors',
  'Food',
  'Street',
  'Design',
  'Tech',
];

const HOME_FILTERS: { id: HomeFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'recommended', label: 'Recommended' },
  { id: 'trending', label: 'Trending' },
  { id: 'latest', label: 'Latest' },
];

export default function App() {
  const store = useCrewStore();
  const { data, currentUser, unreadNotificationsCount } = store;

  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [homeFilter, setHomeFilter] = useState<HomeFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<VideoCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [watchingVideoId, setWatchingVideoId] = useState<string | null>(null);
  const [selectedCreatorId, setSelectedCreatorId] = useState<string | null>(null);
  const [initialShortId, setInitialShortId] = useState<string | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  const getCreator = (creatorId: string) =>
    data.creators.find((c) => c.id === creatorId) || data.creators[0];

  // Filtered home videos
  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.videos.filter((video) => {
      if (selectedCategory !== 'All' && video.category !== selectedCategory) {
        return false;
      }
      if (homeFilter === 'recommended' && !video.isRecommended) return false;
      if (homeFilter === 'trending' && !video.isTrending) return false;
      if (homeFilter === 'latest' && !video.isLatest) return false;
      if (q) {
        const creator = getCreator(video.creatorId);
        const hay = `${video.title} ${video.description} ${video.category} ${creator.name} ${creator.handle}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [data.videos, data.creators, selectedCategory, homeFilter, searchQuery]);

  const featuredVideo = useMemo(() => data.videos[0] || null, [data.videos]);
  const trendingVideos = useMemo(
    () => data.videos.filter((v) => v.isTrending).slice(0, 3),
    [data.videos]
  );
  const latestVideos = useMemo(
    () =>
      [...data.videos]
        .sort((a, b) => b.uploadedTimestamp - a.uploadedTimestamp)
        .slice(0, 3),
    [data.videos]
  );

  const watchingVideo = data.videos.find((v) => v.id === watchingVideoId) || null;
  const watchingCreator = watchingVideo ? getCreator(watchingVideo.creatorId) : null;
  const relatedVideos = useMemo(() => {
    if (!watchingVideo) return [];
    return data.videos.filter((v) => v.id !== watchingVideo.id).slice(0, 6);
  }, [data.videos, watchingVideo]);

  const openCreatorProfile = (creatorId: string) => {
    if (creatorId === data.currentUserId) {
      setActiveTab('profile');
      setSelectedCreatorId(null);
    } else {
      setSelectedCreatorId(creatorId);
      setActiveTab('creators');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openShortFeed = (shortId?: string) => {
    setInitialShortId(shortId || null);
    setActiveTab('shorts');
  };

  const handleNotificationSelect = (notif: CrewNotification) => {
    store.markNotificationRead(notif.id);
    setNotificationsOpen(false);
    if (notif.targetVideoId) {
      setWatchingVideoId(notif.targetVideoId);
    } else {
      openCreatorProfile(notif.creatorId);
    }
  };

  const handleNavClick = (tab: TabId) => {
    if (tab === 'creators') {
      setSelectedCreatorId(null);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isFilteringHome =
    homeFilter !== 'all' || selectedCategory !== 'All' || searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#111110] dark:bg-[#0B0B0C] dark:text-[#F4F4F1] transition-colors duration-200">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 h-15 md:h-16 bg-white/90 dark:bg-[#0E0E10]/90 backdrop-blur-md border-b border-[#E5E5E0] dark:border-[#202025]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#111110] dark:text-[#F4F4F1] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
            aria-label="CREW Home"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF4D2D] shrink-0" aria-hidden="true" />
            <span>CREW</span>
          </button>

          {/* Zone 2: Primary Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {[
              { id: 'home' as TabId, label: 'Home' },
              { id: 'shorts' as TabId, label: 'Shorts' },
              { id: 'creators' as TabId, label: 'Creators' },
              { id: 'profile' as TabId, label: 'My Profile' },
            ].map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#111110] dark:text-[#F4F4F1] font-semibold'
                      : 'text-[#62625B] dark:text-[#9A9A93] hover:text-[#111110] dark:hover:text-[#F4F4F1]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[19px] h-0.5 bg-[#FF4D2D]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={store.toggleTheme}
              aria-label={data.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#62625B] dark:text-[#9A9A93] hover:bg-[#ECECE7] dark:hover:bg-[#1E1E22] hover:text-[#111110] dark:hover:text-[#F4F4F1] transition-colors cursor-pointer"
            >
              {data.theme === 'dark' ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
            </button>

            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              aria-label="Open notifications"
              className="relative w-10 h-10 rounded-full flex items-center justify-center text-[#62625B] dark:text-[#9A9A93] hover:bg-[#ECECE7] dark:hover:bg-[#1E1E22] hover:text-[#111110] dark:hover:text-[#F4F4F1] transition-colors cursor-pointer"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FF4D2D] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold bg-[#FF4D2D] text-white hover:bg-[#E63E20] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
              Upload
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('profile')}
              aria-label="Open your profile"
              className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 cursor-pointer hover:opacity-90 transition-opacity ml-0.5"
              style={{ backgroundColor: currentUser.avatarColor }}
            >
              {currentUser.avatarInitials}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-14 space-y-8">
            {/* Search & Feed Filter Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#62625B] dark:text-[#9A9A93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search videos, creators, topics..."
                  className="w-full rounded-full bg-white dark:bg-[#141416] border border-[#E5E5E0] dark:border-[#242428] pl-10 pr-9 py-2.5 text-sm text-[#111110] dark:text-[#F4F4F1] placeholder:text-[#86867E] focus:outline-none focus:ring-2 focus:ring-[#FF4D2D]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#62625B] dark:text-[#9A9A93] hover:text-[#111110] dark:hover:text-[#F4F4F1] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="inline-flex items-center p-1 rounded-xl bg-[#ECECE7] dark:bg-[#17171B] overflow-x-auto no-scrollbar self-start md:self-auto">
                {HOME_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setHomeFilter(f.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      homeFilter === f.id
                        ? 'bg-white dark:bg-[#26262C] text-[#111110] dark:text-[#F4F4F1] shadow-sm'
                        : 'text-[#62625B] dark:text-[#9A9A93] hover:text-[#111110] dark:hover:text-[#F4F4F1]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Strip */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mt-3 pb-1">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                      active
                        ? 'bg-[#111110] text-white border-[#111110] dark:bg-[#F4F4F1] dark:text-[#111110] dark:border-[#F4F4F1]'
                        : 'bg-white dark:bg-[#141416] text-[#52524C] dark:text-[#A3A39C] border-[#E5E5E0] dark:border-[#242428] hover:border-[#CBCBC3] dark:hover:border-[#34343B]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Featured Spotlight Hero (shown when on unfiltered All view) */}
            {!isFilteringHome && featuredVideo && (() => {
              const featCreator = getCreator(featuredVideo.creatorId);
              const isJoined = data.joinedCreatorIds.includes(featCreator.id);
              const isOwn = featCreator.id === data.currentUserId;

              return (
                <section className="relative rounded-3xl overflow-hidden bg-[#121214] border border-[#E5E5E0] dark:border-[#242428] grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setWatchingVideoId(featuredVideo.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setWatchingVideoId(featuredVideo.id);
                      }
                    }}
                    className="lg:col-span-7 relative aspect-video lg:aspect-auto lg:min-h-[380px] cursor-pointer overflow-hidden group"
                  >
                    <MediaArtwork
                      src={featuredVideo.thumbnailUrl}
                      alt={featuredVideo.title}
                      theme={featuredVideo.artworkTheme}
                      label={featuredVideo.artworkLabel}
                      imageClassName="transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#121214]/40" />
                    <div className="absolute bottom-4 left-4 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-black/70 backdrop-blur-md text-white px-3 py-1 text-xs font-medium font-mono tabular-nums">
                        <Play className="w-3 h-3 fill-current" />
                        {featuredVideo.duration}
                      </span>
                    </div>
                  </div>

                  <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center text-white bg-[#121214]">
                    <p className="text-xs font-semibold text-[#FF4D2D] tracking-wide">
                      Featured · {featuredVideo.category}
                    </p>
                    <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold leading-tight text-balance">
                      {featuredVideo.title}
                    </h1>
                    <p className="mt-3 text-sm text-white/70 leading-relaxed line-clamp-3">
                      {featuredVideo.description}
                    </p>

                    <div className="mt-5 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openCreatorProfile(featCreator.id)}
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 cursor-pointer"
                        style={{ backgroundColor: featCreator.avatarColor }}
                      >
                        {featCreator.avatarInitials}
                      </button>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => openCreatorProfile(featCreator.id)}
                          className="text-sm font-semibold hover:underline cursor-pointer block truncate"
                        >
                          {featCreator.name}
                        </button>
                        <p className="text-xs text-white/70 tabular-nums">
                          {formatCompactCount(featCreator.crewCount)} CREW ·{' '}
                          {formatCompactCount(featuredVideo.views)} views
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setWatchingVideoId(featuredVideo.id)}
                        className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold bg-white text-[#111110] hover:bg-white/90 transition-colors cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        Watch
                      </button>

                      {!isOwn && (
                        <CrewButton
                          isJoined={isJoined}
                          creatorName={featCreator.name}
                          onToggle={() => store.toggleCrewMembership(featCreator.id)}
                          variant="overlay"
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => store.toggleVideoLike(featuredVideo.id)}
                        aria-label="Like featured video"
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                          featuredVideo.likedByMe
                            ? 'bg-[#FF4D2D]/20 text-[#FF4D2D]'
                            : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${featuredVideo.likedByMe ? 'fill-current' : ''}`} />
                        {formatCompactCount(featuredVideo.likes)}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          store.shareItem('video', featuredVideo.id, featuredVideo.title)
                        }
                        aria-label="Share featured video"
                        className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </section>
              );
            })()}

            {/* Main Filtered Videos Section */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#111110] dark:text-[#F4F4F1]">
                  {homeFilter === 'recommended'
                    ? 'Recommended for you'
                    : homeFilter === 'trending'
                    ? 'Trending now'
                    : homeFilter === 'latest'
                    ? 'Latest uploads'
                    : selectedCategory !== 'All'
                    ? `${selectedCategory} videos`
                    : searchQuery.trim()
                    ? `Results for "${searchQuery.trim()}"`
                    : 'Recommended videos'}
                </h2>
                <span className="text-xs text-[#62625B] dark:text-[#9A9A93] tabular-nums">
                  {filteredVideos.length} videos
                </span>
              </div>

              {filteredVideos.length === 0 ? (
                <div className="text-center py-16 bg-white dark:bg-[#141416] rounded-2xl border border-[#E5E5E0] dark:border-[#242428]">
                  <p className="text-sm text-[#62625B] dark:text-[#9A9A93]">
                    No videos matched your filter. Try clearing your search or picking another category.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                      setHomeFilter('all');
                    }}
                    className="mt-4 rounded-full px-4 py-2 text-xs font-semibold bg-[#FF4D2D] text-white cursor-pointer"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredVideos.map((video) => {
                    const creator = getCreator(video.creatorId);
                    return (
                      <VideoCard
                        key={video.id}
                        video={video}
                        creator={creator}
                        isJoined={data.joinedCreatorIds.includes(creator.id)}
                        isOwnCreator={creator.id === data.currentUserId}
                        onWatch={(id) => setWatchingVideoId(id)}
                        onOpenCreator={openCreatorProfile}
                        onToggleCrew={store.toggleCrewMembership}
                        onLike={store.toggleVideoLike}
                        onComment={(id) => setWatchingVideoId(id)}
                        onShare={(v) => store.shareItem('video', v.id, v.title)}
                      />
                    );
                  })}
                </div>
              )}
            </section>

            {/* Vertical Shorts Shelf */}
            {!isFilteringHome && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Film className="w-5 h-5 text-[#FF4D2D]" />
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#111110] dark:text-[#F4F4F1]">
                      Shorts
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => openShortFeed()}
                    className="text-xs font-semibold text-[#FF4D2D] hover:underline cursor-pointer"
                  >
                    Watch full-screen
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                  {data.shorts.map((short) => {
                    const sCreator = getCreator(short.creatorId);
                    return (
                      <button
                        key={short.id}
                        type="button"
                        onClick={() => openShortFeed(short.id)}
                        className="group relative aspect-[9/16] rounded-2xl overflow-hidden bg-black text-left cursor-pointer border border-[#E5E5E0] dark:border-[#242428]"
                      >
                        <MediaArtwork
                          src={short.mediaUrl}
                          alt={short.title}
                          theme={short.artworkTheme}
                          label={short.artworkLabel}
                          variant="vertical"
                          imageClassName="transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-3">
                          <p className="text-xs font-semibold text-white line-clamp-2 leading-snug">
                            {short.title}
                          </p>
                          <p className="mt-1 text-[11px] text-white/75 tabular-nums truncate">
                            {sCreator.name} · {formatCompactCount(short.views)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Trending & Latest Curated Rows */}
            {!isFilteringHome && (
              <>
                <section>
                  <div className="flex items-center gap-2 mb-4">
                    <Flame className="w-5 h-5 text-[#FF4D2D]" />
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#111110] dark:text-[#F4F4F1]">
                      Trending videos
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {trendingVideos.map((video) => {
                      const creator = getCreator(video.creatorId);
                      return (
                        <VideoCard
                          key={`trend-${video.id}`}
                          video={video}
                          creator={creator}
                          isJoined={data.joinedCreatorIds.includes(creator.id)}
                          isOwnCreator={creator.id === data.currentUserId}
                          onWatch={(id) => setWatchingVideoId(id)}
                          onOpenCreator={openCreatorProfile}
                          onToggleCrew={store.toggleCrewMembership}
                          onLike={store.toggleVideoLike}
                          onComment={(id) => setWatchingVideoId(id)}
                          onShare={(v) => store.shareItem('video', v.id, v.title)}
                        />
                      );
                    })}
                  </div>
                </section>

                <section>
                  <div className="flex items-center gap-2 mb-4">
                    <Clock className="w-5 h-5 text-[#FF4D2D]" />
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#111110] dark:text-[#F4F4F1]">
                      Latest uploads
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {latestVideos.map((video) => {
                      const creator = getCreator(video.creatorId);
                      return (
                        <VideoCard
                          key={`latest-${video.id}`}
                          video={video}
                          creator={creator}
                          isJoined={data.joinedCreatorIds.includes(creator.id)}
                          isOwnCreator={creator.id === data.currentUserId}
                          onWatch={(id) => setWatchingVideoId(id)}
                          onOpenCreator={openCreatorProfile}
                          onToggleCrew={store.toggleCrewMembership}
                          onLike={store.toggleVideoLike}
                          onComment={(id) => setWatchingVideoId(id)}
                          onShare={(v) => store.shareItem('video', v.id, v.title)}
                        />
                      );
                    })}
                  </div>
                </section>
              </>
            )}

            {/* Quiet footer */}
            <footer className="pt-8 border-t border-[#E5E5E0] dark:border-[#222226] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#62625B] dark:text-[#9A9A93]">
              <p className="font-display font-semibold text-[#111110] dark:text-[#F4F4F1]">
                CREW
              </p>
              <p>
                Free community memberships · No payments, no paywalls · Saved in your browser
              </p>
            </footer>
          </div>
        )}

        {activeTab === 'shorts' && (
          <ShortsView
            shorts={data.shorts}
            creators={data.creators}
            joinedCreatorIds={data.joinedCreatorIds}
            currentUserId={data.currentUserId}
            initialShortId={initialShortId}
            onToggleCrew={store.toggleCrewMembership}
            onToggleLike={store.toggleShortLike}
            onAddComment={store.addShortComment}
            onShare={(s) => store.shareItem('short', s.id, s.title)}
            onOpenCreator={openCreatorProfile}
          />
        )}

        {activeTab === 'creators' && (
          <CreatorsView
            creators={data.creators}
            videos={data.videos}
            shorts={data.shorts}
            joinedCreatorIds={data.joinedCreatorIds}
            currentUserId={data.currentUserId}
            selectedCreatorId={selectedCreatorId}
            onSelectCreator={setSelectedCreatorId}
            onToggleCrew={store.toggleCrewMembership}
            onWatchVideo={(id) => setWatchingVideoId(id)}
            onOpenShort={(id) => openShortFeed(id)}
            onLikeVideo={store.toggleVideoLike}
            onShareVideo={(v) => store.shareItem('video', v.id, v.title)}
            onShareCreator={(c) => store.shareItem('creator', c.id, c.name)}
            onOpenUpload={() => setUploadOpen(true)}
            onSimulateJoin={store.simulateIncomingCrewJoin}
            onUpdateProfile={store.updateCurrentUserProfile}
          />
        )}

        {activeTab === 'profile' && (
          <CreatorsView
            creators={data.creators}
            videos={data.videos}
            shorts={data.shorts}
            joinedCreatorIds={data.joinedCreatorIds}
            currentUserId={data.currentUserId}
            selectedCreatorId={data.currentUserId}
            profileOnlyMode={true}
            onSelectCreator={setSelectedCreatorId}
            onToggleCrew={store.toggleCrewMembership}
            onWatchVideo={(id) => setWatchingVideoId(id)}
            onOpenShort={(id) => openShortFeed(id)}
            onLikeVideo={store.toggleVideoLike}
            onShareVideo={(v) => store.shareItem('video', v.id, v.title)}
            onShareCreator={(c) => store.shareItem('creator', c.id, c.name)}
            onOpenUpload={() => setUploadOpen(true)}
            onSimulateJoin={store.simulateIncomingCrewJoin}
            onUpdateProfile={store.updateCurrentUserProfile}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-[68px] pb-safe bg-white/95 dark:bg-[#0E0E10]/95 backdrop-blur-md border-t border-[#E5E5E0] dark:border-[#202025] grid grid-cols-5 items-center"
        aria-label="Primary mobile navigation"
      >
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer ${
            activeTab === 'home' ? 'text-[#FF4D2D]' : 'text-[#62625B] dark:text-[#9A9A93]'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-medium">Home</span>
        </button>

        <button
          type="button"
          onClick={() => handleNavClick('shorts')}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer ${
            activeTab === 'shorts' ? 'text-[#FF4D2D]' : 'text-[#62625B] dark:text-[#9A9A93]'
          }`}
        >
          <Film className="w-5 h-5" />
          <span className="text-[10px] font-medium">Shorts</span>
        </button>

        <button
          type="button"
          onClick={() => setUploadOpen(true)}
          aria-label="Upload Video or Short"
          className="flex flex-col items-center justify-center min-h-[44px] cursor-pointer"
        >
          <span className="w-10 h-10 rounded-full bg-[#FF4D2D] text-white flex items-center justify-center shadow-md">
            <Plus className="w-5 h-5" strokeWidth={2.5} />
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleNavClick('creators')}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer ${
            activeTab === 'creators' ? 'text-[#FF4D2D]' : 'text-[#62625B] dark:text-[#9A9A93]'
          }`}
        >
          {activeTab === 'creators' ? (
            <Users className="w-5 h-5" />
          ) : (
            <Compass className="w-5 h-5" />
          )}
          <span className="text-[10px] font-medium">Creators</span>
        </button>

        <button
          type="button"
          onClick={() => handleNavClick('profile')}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer ${
            activeTab === 'profile' ? 'text-[#FF4D2D]' : 'text-[#62625B] dark:text-[#9A9A93]'
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-[10px] font-medium">Profile</span>
        </button>
      </nav>

      {/* Modals & Drawers */}
      {watchingVideo && watchingCreator && (
        <VideoPlayerModal
          video={watchingVideo}
          creator={watchingCreator}
          allCreators={data.creators}
          relatedVideos={relatedVideos}
          joinedCreatorIds={data.joinedCreatorIds}
          currentUserId={data.currentUserId}
          onClose={() => setWatchingVideoId(null)}
          onWatchVideo={(id) => setWatchingVideoId(id)}
          onOpenCreator={openCreatorProfile}
          onToggleCrew={store.toggleCrewMembership}
          onToggleLike={store.toggleVideoLike}
          onAddComment={store.addVideoComment}
          onDeleteComment={store.deleteVideoComment}
          onLikeComment={store.toggleCommentLike}
          onShare={(v) => store.shareItem('video', v.id, v.title)}
        />
      )}

      <NotificationsDrawer
        isOpen={notificationsOpen}
        notifications={data.notifications}
        onClose={() => setNotificationsOpen(false)}
        onMarkAllRead={store.markAllNotificationsRead}
        onSelectNotification={handleNotificationSelect}
        onSimulateJoin={store.simulateIncomingCrewJoin}
      />

      <UploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onPublish={store.publishUpload}
      />

      <ShareToast toasts={store.toasts} onDismiss={store.dismissToast} />
    </div>
  );
}
