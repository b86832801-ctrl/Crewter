export type TabId = 'home' | 'shorts' | 'creators' | 'profile';

export type HomeFilter = 'all' | 'recommended' | 'trending' | 'latest';

export type VideoCategory =
  | 'All'
  | 'Cinema'
  | 'Music'
  | 'Outdoors'
  | 'Food'
  | 'Street'
  | 'Design'
  | 'Tech';

export type ArtworkTheme =
  | 'midnight-ember'
  | 'forest-mist'
  | 'cobalt-studio'
  | 'sand-terracotta'
  | 'obsidian-gold'
  | 'slate-horizon'
  | 'crimson-velvet'
  | 'jade-minimal';

export interface CrewMember {
  id: string;
  name: string;
  handle: string;
  initials: string;
  accentColor: string;
  joinedAt: string;
  role: 'Founding Member' | 'Member' | 'Regular';
  isCurrentUser?: boolean;
}

export interface Creator {
  id: string;
  name: string;
  handle: string;
  bio: string;
  location: string;
  category: Exclude<VideoCategory, 'All'>;
  avatarInitials: string;
  avatarColor: string;
  bannerTheme: ArtworkTheme;
  verified: boolean;
  crewCount: number;
  totalViews: number;
  joinedYear: number;
  crewMembers: CrewMember[];
  isCurrentUser?: boolean;
}

export interface CommentItem {
  id: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorInitials: string;
  authorColor: string;
  text: string;
  createdAt: string;
  likes: number;
  likedByMe?: boolean;
  isCurrentUser?: boolean;
}

export interface ChapterItem {
  time: string;
  label: string;
  percent: number;
}

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  creatorId: string;
  category: Exclude<VideoCategory, 'All'>;
  duration: string;
  durationSeconds: number;
  views: number;
  uploadedAt: string;
  uploadedTimestamp: number;
  thumbnailUrl?: string;
  artworkTheme: ArtworkTheme;
  artworkLabel?: string;
  artworkSublabel?: string;
  likes: number;
  likedByMe: boolean;
  shares: number;
  isTrending: boolean;
  isRecommended: boolean;
  isLatest: boolean;
  chapters: ChapterItem[];
  comments: CommentItem[];
}

export interface ShortItem {
  id: string;
  title: string;
  caption: string;
  creatorId: string;
  category: Exclude<VideoCategory, 'All'>;
  durationSeconds: number;
  views: number;
  uploadedAt: string;
  mediaUrl?: string;
  artworkTheme: ArtworkTheme;
  artworkLabel?: string;
  artworkSublabel?: string;
  soundLabel: string;
  likes: number;
  likedByMe: boolean;
  shares: number;
  comments: CommentItem[];
}

export interface CrewNotification {
  id: string;
  type: 'crew_join' | 'crew_leave' | 'comment' | 'like';
  creatorId: string;
  actorName: string;
  actorHandle: string;
  actorInitials: string;
  actorColor: string;
  message: string;
  createdAt: string;
  read: boolean;
  targetVideoId?: string;
  targetShortId?: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  subtitle?: string;
  tone?: 'default' | 'accent' | 'success';
}

export interface CrewStoreData {
  theme: 'dark' | 'light';
  currentUserId: string;
  joinedCreatorIds: string[];
  creators: Creator[];
  videos: VideoItem[];
  shorts: ShortItem[];
  notifications: CrewNotification[];
}
