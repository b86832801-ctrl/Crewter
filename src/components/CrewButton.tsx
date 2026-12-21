import React, { useState } from 'react';
import { Check, UserMinus, Users } from 'lucide-react';

interface CrewButtonProps {
  isJoined: boolean;
  creatorName: string;
  onToggle: () => void;
  size?: 'sm' | 'md';
  variant?: 'default' | 'overlay';
  className?: string;
}

export const CrewButton: React.FC<CrewButtonProps> = ({
  isJoined,
  creatorName,
  onToggle,
  size = 'md',
  variant = 'default',
  className = '',
}) => {
  const [confirmingLeave, setConfirmingLeave] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isJoined) {
      setConfirmingLeave((prev) => !prev);
    } else {
      setConfirmingLeave(false);
      onToggle();
    }
  };

  const handleConfirmLeave = (e: React.MouseEvent) => {
    e.stopPropagation();
    setConfirmingLeave(false);
    onToggle();
  };

  const handleCancel = (e: React.MouseEvent) => {
    e.stopPropagation();
    setConfirmingLeave(false);
  };

  const sizeClass =
    size === 'sm'
      ? 'px-3 py-1.5 text-xs min-h-[34px]'
      : 'px-4 py-2 text-xs sm:text-sm min-h-[40px]';

  const joinedClass =
    variant === 'overlay'
      ? 'bg-white/20 text-white backdrop-blur-md hover:bg-white/30 border border-white/25'
      : 'bg-[#ECECE7] text-[#111110] hover:bg-[#E1E1DA] dark:bg-[#232327] dark:text-[#F4F4F1] dark:hover:bg-[#2D2D33] border border-transparent';

  const unjoinedClass =
    'bg-[#FF4D2D] text-white hover:bg-[#E63E20] border border-transparent shadow-sm';

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-1.5 rounded-full font-semibold tracking-tight whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D2D] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B0B0C] ${sizeClass} ${
          isJoined ? joinedClass : unjoinedClass
        } ${className}`}
        aria-label={isJoined ? `In ${creatorName}'s CREW` : `Join ${creatorName}'s CREW`}
      >
        {isJoined ? (
          <>
            <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />
            <span>IN CREW</span>
          </>
        ) : (
          <>
            <Users className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
            <span>JOIN CREW</span>
          </>
        )}
      </button>

      {confirmingLeave && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 bottom-full mb-2 z-50 w-56 rounded-2xl bg-white dark:bg-[#19191D] border border-[#E5E5E0] dark:border-[#2C2C32] shadow-xl p-3 animate-crew-pop text-left"
        >
          <p className="text-xs font-medium text-[#111110] dark:text-[#F4F4F1]">
            Leave <span className="font-semibold">{creatorName}</span>'s CREW?
          </p>
          <p className="mt-1 text-[11px] text-[#62625B] dark:text-[#9A9A93]">
            You can rejoin anytime for free.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleConfirmLeave}
              className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#111110] text-white dark:bg-[#F4F4F1] dark:text-[#111110] px-2.5 py-1.5 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <UserMinus className="w-3.5 h-3.5" />
              Leave
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#62625B] dark:text-[#9A9A93] hover:bg-[#F2F2EE] dark:hover:bg-[#25252B] transition-colors cursor-pointer"
            >
              Stay
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
