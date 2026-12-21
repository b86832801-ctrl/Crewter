import { useCallback, useEffect, useState } from 'react';
import {
  CURRENT_USER_ID,
  INITIAL_STORE_DATA,
  SIMULATED_JOINERS,
} from '../data/seedData';
import {
  ArtworkTheme,
  CrewNotification,
  CrewStoreData,
  ToastMessage,
  VideoCategory,
} from '../types/crew';

const STORAGE_KEY = 'crew_social_app_v1';

const loadInitialState = (): CrewStoreData => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STORE_DATA;
    const parsed = JSON.parse(raw) as CrewStoreData;
    if (!parsed || !Array.isArray(parsed.creators) || !Array.isArray(parsed.videos)) {
      return INITIAL_STORE_DATA;
    }
    return parsed;
  } catch {
    return INITIAL_STORE_DATA;
  }
};

export function useCrewStore() {
  const [data, setData] = useState<CrewStoreData>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist to localStorage whenever state updates
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [data]);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (data.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [data.theme]);

  const pushToast = useCallback(
    (title: string, subtitle?: string, tone: ToastMessage['tone'] = 'default') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, subtitle, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3400);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleTheme = useCallback(() => {
    setData((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const toggleCrewMembership = useCallback(
    (creatorId: string) => {
      setData((prev) => {
        const targetCreator = prev.creators.find((c) => c.id === creatorId);
        const currentUser = prev.creators.find((c) => c.id === prev.currentUserId);
        if (!targetCreator || !currentUser || creatorId === prev.currentUserId) {
          return prev;
        }

        const isAlreadyInCrew = prev.joinedCreatorIds.includes(creatorId);
        const joinedCreatorIds = isAlreadyInCrew
          ? prev.joinedCreatorIds.filter((id) => id !== creatorId)
          : [...prev.joinedCreatorIds, creatorId];

        const creators = prev.creators.map((c) => {
          if (c.id !== creatorId) return c;
          if (isAlreadyInCrew) {
            return {
              ...c,
              crewCount: Math.max(0, c.crewCount - 1),
              crewMembers: c.crewMembers.filter((m) => !m.isCurrentUser),
            };
          }
          const existsAlready = c.crewMembers.some((m) => m.isCurrentUser);
          return {
            ...c,
            crewCount: c.crewCount + 1,
            crewMembers: existsAlready
              ? c.crewMembers
              : [
                  {
                    id: `mem-${Date.now()}`,
                    name: currentUser.name,
                    handle: currentUser.handle,
                    initials: currentUser.avatarInitials,
                    accentColor: currentUser.avatarColor,
                    joinedAt: 'Just now',
                    role: 'Member' as const,
                    isCurrentUser: true,
                  },
                  ...c.crewMembers,
                ],
          };
        });

        const newNotification: CrewNotification = {
          id: `notif-${Date.now()}`,
          type: isAlreadyInCrew ? 'crew_leave' : 'crew_join',
          creatorId,
          actorName: currentUser.name,
          actorHandle: currentUser.handle,
          actorInitials: currentUser.avatarInitials,
          actorColor: currentUser.avatarColor,
          message: isAlreadyInCrew
            ? `left ${targetCreator.name}'s CREW`
            : `joined ${targetCreator.name}'s CREW — creator notified`,
          createdAt: 'Just now',
          read: false,
        };

        pushToast(
          isAlreadyInCrew
            ? `Left ${targetCreator.name}'s CREW`
            : `Joined ${targetCreator.name}'s CREW`,
          isAlreadyInCrew
            ? 'You can rejoin anytime for free.'
            : `${targetCreator.name} has been notified you joined.`,
          isAlreadyInCrew ? 'default' : 'accent'
        );

        return {
          ...prev,
          joinedCreatorIds,
          creators,
          notifications: [newNotification, ...prev.notifications],
        };
      });
    },
    [pushToast]
  );

  // Lets the user experience a real-time fan joining THEIR creator profile & getting notified
  const simulateIncomingCrewJoin = useCallback(() => {
    setData((prev) => {
      const candidate =
        SIMULATED_JOINERS[Math.floor(Math.random() * SIMULATED_JOINERS.length)];
      const memberId = `mem-sim-${Date.now()}`;
      const creators = prev.creators.map((c) => {
        if (c.id !== prev.currentUserId) return c;
        return {
          ...c,
          crewCount: c.crewCount + 1,
          crewMembers: [
            {
              id: memberId,
              name: candidate.name,
              handle: candidate.handle,
              initials: candidate.initials,
              accentColor: candidate.color,
              joinedAt: 'Just now',
              role: 'Member' as const,
            },
            ...c.crewMembers,
          ],
        };
      });

      const notif: CrewNotification = {
        id: `notif-${Date.now()}`,
        type: 'crew_join',
        creatorId: prev.currentUserId,
        actorName: candidate.name,
        actorHandle: candidate.handle,
        actorInitials: candidate.initials,
        actorColor: candidate.color,
        message: 'joined your CREW',
        createdAt: 'Just now',
        read: false,
      };

      pushToast(
        `${candidate.name} joined your CREW`,
        `${candidate.handle} is now on your member roster.`,
        'accent'
      );

      return {
        ...prev,
        creators,
        notifications: [notif, ...prev.notifications],
      };
    });
  }, [pushToast]);

  const toggleVideoLike = useCallback((videoId: string) => {
    setData((prev) => ({
      ...prev,
      videos: prev.videos.map((v) =>
        v.id === videoId
          ? {
              ...v,
              likedByMe: !v.likedByMe,
              likes: v.likedByMe ? Math.max(0, v.likes - 1) : v.likes + 1,
            }
          : v
      ),
    }));
  }, []);

  const toggleShortLike = useCallback((shortId: string) => {
    setData((prev) => ({
      ...prev,
      shorts: prev.shorts.map((s) =>
        s.id === shortId
          ? {
              ...s,
              likedByMe: !s.likedByMe,
              likes: s.likedByMe ? Math.max(0, s.likes - 1) : s.likes + 1,
            }
          : s
      ),
    }));
  }, []);

  const addVideoComment = useCallback(
    (videoId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setData((prev) => {
        const currentUser = prev.creators.find((c) => c.id === prev.currentUserId);
        if (!currentUser) return prev;
        const newComment = {
          id: `vc-${Date.now()}`,
          authorId: currentUser.id,
          authorName: currentUser.name,
          authorHandle: currentUser.handle,
          authorInitials: currentUser.avatarInitials,
          authorColor: currentUser.avatarColor,
          text: trimmed,
          createdAt: 'Just now',
          likes: 0,
          likedByMe: false,
          isCurrentUser: true,
        };
        return {
          ...prev,
          videos: prev.videos.map((v) =>
            v.id === videoId ? { ...v, comments: [newComment, ...v.comments] } : v
          ),
        };
      });
      pushToast('Comment posted', undefined, 'success');
    },
    [pushToast]
  );

  const deleteVideoComment = useCallback((videoId: string, commentId: string) => {
    setData((prev) => ({
      ...prev,
      videos: prev.videos.map((v) =>
        v.id === videoId
          ? { ...v, comments: v.comments.filter((c) => c.id !== commentId) }
          : v
      ),
    }));
  }, []);

  const toggleCommentLike = useCallback((videoId: string, commentId: string) => {
    setData((prev) => ({
      ...prev,
      videos: prev.videos.map((v) =>
        v.id !== videoId
          ? v
          : {
              ...v,
              comments: v.comments.map((c) =>
                c.id === commentId
                  ? {
                      ...c,
                      likedByMe: !c.likedByMe,
                      likes: c.likedByMe ? Math.max(0, c.likes - 1) : c.likes + 1,
                    }
                  : c
              ),
            }
      ),
    }));
  }, []);

  const addShortComment = useCallback(
    (shortId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setData((prev) => {
        const currentUser = prev.creators.find((c) => c.id === prev.currentUserId);
        if (!currentUser) return prev;
        const newComment = {
          id: `sc-${Date.now()}`,
          authorId: currentUser.id,
          authorName: currentUser.name,
          authorHandle: currentUser.handle,
          authorInitials: currentUser.avatarInitials,
          authorColor: currentUser.avatarColor,
          text: trimmed,
          createdAt: 'Just now',
          likes: 0,
          likedByMe: false,
          isCurrentUser: true,
        };
        return {
          ...prev,
          shorts: prev.shorts.map((s) =>
            s.id === shortId ? { ...s, comments: [newComment, ...s.comments] } : s
          ),
        };
      });
      pushToast('Comment added to Short', undefined, 'success');
    },
    [pushToast]
  );

  const shareItem = useCallback(
    (kind: 'video' | 'short' | 'creator', id: string, title: string) => {
      const url = `${window.location.origin}${window.location.pathname}#${kind}/${id}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).catch(() => {});
      }
      if (kind === 'video') {
        setData((prev) => ({
          ...prev,
          videos: prev.videos.map((v) =>
            v.id === id ? { ...v, shares: v.shares + 1 } : v
          ),
        }));
      } else if (kind === 'short') {
        setData((prev) => ({
          ...prev,
          shorts: prev.shorts.map((s) =>
            s.id === id ? { ...s, shares: s.shares + 1 } : s
          ),
        }));
      }
      pushToast('Link copied to share', title, 'success');
    },
    [pushToast]
  );

  const publishUpload = useCallback(
    (payload: {
      kind: 'video' | 'short';
      title: string;
      description: string;
      category: Exclude<VideoCategory, 'All'>;
      artworkTheme: ArtworkTheme;
      mediaUrl?: string;
    }) => {
      setData((prev) => {
        const currentUser = prev.creators.find((c) => c.id === prev.currentUserId);
        if (!currentUser) return prev;
        if (payload.kind === 'video') {
          const newVideo = {
            id: `vid-user-${Date.now()}`,
            title: payload.title.trim(),
            description: payload.description.trim() || 'Uploaded directly on CREW.',
            creatorId: CURRENT_USER_ID,
            category: payload.category,
            duration: '08:24',
            durationSeconds: 504,
            views: 1,
            uploadedAt: 'Just now',
            uploadedTimestamp: Date.now(),
            thumbnailUrl: payload.mediaUrl,
            artworkTheme: payload.artworkTheme,
            artworkLabel: payload.title.trim().slice(0, 26),
            artworkSublabel: `${payload.category} · Just uploaded`,
            likes: 0,
            likedByMe: false,
            shares: 0,
            isTrending: false,
            isRecommended: true,
            isLatest: true,
            chapters: [
              { time: '00:00', label: 'Intro', percent: 0 },
              { time: '04:10', label: 'Main session', percent: 50 },
            ],
            comments: [],
          };
          return {
            ...prev,
            videos: [newVideo, ...prev.videos],
          };
        }

        const newShort = {
          id: `short-user-${Date.now()}`,
          title: payload.title.trim(),
          caption: payload.description.trim() || 'New vertical Short on CREW.',
          creatorId: CURRENT_USER_ID,
          category: payload.category,
          durationSeconds: 21,
          views: 1,
          uploadedAt: 'Just now',
          mediaUrl: payload.mediaUrl,
          artworkTheme: payload.artworkTheme,
          artworkLabel: payload.title.trim().slice(0, 24),
          artworkSublabel: `${payload.category} · Short`,
          soundLabel: `${currentUser.name} · Original Sound`,
          likes: 0,
          likedByMe: false,
          shares: 0,
          comments: [],
        };
        return {
          ...prev,
          shorts: [newShort, ...prev.shorts],
        };
      });

      pushToast(
        payload.kind === 'video' ? 'Video published!' : 'Short published!',
        'Now live on your profile and feed.',
        'success'
      );
    },
    [pushToast]
  );

  const updateCurrentUserProfile = useCallback(
    (updates: { name: string; handle: string; bio: string; location: string }) => {
      setData((prev) => ({
        ...prev,
        creators: prev.creators.map((c) => {
          if (c.id !== prev.currentUserId) return c;
          const cleanName = updates.name.trim() || c.name;
          const cleanHandle = updates.handle.trim()
            ? updates.handle.trim().startsWith('@')
              ? updates.handle.trim()
              : `@${updates.handle.trim()}`
            : c.handle;
          const initials = cleanName
            .split(/\s+/)
            .slice(0, 2)
            .map((p) => p[0]?.toUpperCase() || '')
            .join('');
          return {
            ...c,
            name: cleanName,
            handle: cleanHandle,
            bio: updates.bio.trim() || c.bio,
            location: updates.location.trim() || c.location,
            avatarInitials: initials || c.avatarInitials,
          };
        }),
      }));
      pushToast('Profile saved', undefined, 'success');
    },
    [pushToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const currentUser =
    data.creators.find((c) => c.id === data.currentUserId) || data.creators[0];
  const unreadNotificationsCount = data.notifications.filter((n) => !n.read).length;

  return {
    data,
    currentUser,
    unreadNotificationsCount,
    toasts,
    dismissToast,
    pushToast,
    toggleTheme,
    toggleCrewMembership,
    simulateIncomingCrewJoin,
    toggleVideoLike,
    toggleShortLike,
    addVideoComment,
    deleteVideoComment,
    toggleCommentLike,
    addShortComment,
    shareItem,
    publishUpload,
    updateCurrentUserProfile,
    markAllNotificationsRead,
    markNotificationRead,
  };
}
