import React from 'react';
import { Bell, BellPlus, CheckCheck, MessageCircle, UserMinus, Users, X } from 'lucide-react';
import { CrewNotification } from '../types/crew';

interface NotificationsDrawerProps {
  isOpen: boolean;
  notifications: CrewNotification[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onSelectNotification: (notif: CrewNotification) => void;
  onSimulateJoin: () => void;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  isOpen,
  notifications,
  onClose,
  onMarkAllRead,
  onSelectNotification,
  onSimulateJoin,
}) => {
  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div
      className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-xs flex justify-end animate-fade-in"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-white dark:bg-[#121214] border-l border-[#E5E5E0] dark:border-[#242428] flex flex-col shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-[#E5E5E0] dark:border-[#242428] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#FF4D2D]" />
            <h2 className="font-display text-base font-bold text-[#111110] dark:text-[#F4F4F1]">
              Notifications
            </h2>
            {unreadCount > 0 && (
              <span className="text-xs font-semibold text-[#FF4D2D] tabular-nums">
                {unreadCount} new
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#62625B] dark:text-[#9A9A93] hover:bg-[#ECECE7] dark:hover:bg-[#232327] cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark read
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="p-1.5 rounded-full text-[#62625B] dark:text-[#9A9A93] hover:bg-[#ECECE7] dark:hover:bg-[#232327] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Creator Notification Test Strip */}
        <div className="px-5 py-3 bg-[#F7F7F5] dark:bg-[#18181C] border-b border-[#E5E5E0] dark:border-[#242428] flex items-center justify-between gap-3">
          <p className="text-xs text-[#62625B] dark:text-[#9A9A93]">
            Creators receive an alert whenever someone joins their CREW.
          </p>
          <button
            type="button"
            onClick={onSimulateJoin}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold bg-[#FF4D2D] text-white hover:bg-[#E63E20] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BellPlus className="w-3.5 h-3.5" />
            Test Join
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#ECECE7] dark:divide-[#202025] crew-scroll">
          {notifications.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm text-[#62625B] dark:text-[#9A9A93]">
                No notifications yet. Join a creator&apos;s CREW or test a member alert above.
              </p>
            </div>
          ) : (
            notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onSelectNotification(n)}
                className={`w-full text-left px-5 py-4 flex items-start gap-3 transition-colors cursor-pointer hover:bg-[#F7F7F5] dark:hover:bg-[#19191E] ${
                  !n.read ? 'bg-[#FF4D2D]/[0.04]' : ''
                }`}
              >
                <div className="relative shrink-0">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: n.actorColor }}
                  >
                    {n.actorInitials}
                  </div>
                  <div
                    className={`absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center ring-2 ring-white dark:ring-[#121214] ${
                      n.type === 'crew_join'
                        ? 'bg-[#FF4D2D] text-white'
                        : n.type === 'crew_leave'
                        ? 'bg-[#52525B] text-white'
                        : 'bg-[#0EA5E9] text-white'
                    }`}
                  >
                    {n.type === 'crew_join' ? (
                      <Users className="w-2.5 h-2.5" />
                    ) : n.type === 'crew_leave' ? (
                      <UserMinus className="w-2.5 h-2.5" />
                    ) : (
                      <MessageCircle className="w-2.5 h-2.5" />
                    )}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm text-[#111110] dark:text-[#F4F4F1] leading-snug">
                    <span className="font-semibold">{n.actorName}</span>{' '}
                    <span className="text-[#464641] dark:text-[#C8C8C2]">{n.message}</span>
                  </p>
                  <p className="mt-1 text-xs text-[#62625B] dark:text-[#9A9A93]">
                    {n.actorHandle} · {n.createdAt}
                  </p>
                </div>

                {!n.read && (
                  <span
                    className="w-2 h-2 rounded-full bg-[#FF4D2D] mt-2 shrink-0"
                    aria-label="Unread"
                  />
                )}
              </button>
            ))
          )}
        </div>
      </aside>
    </div>
  );
};
