import React, { useState } from 'react';
import { Film, ImagePlus, PlaySquare, X } from 'lucide-react';
import { ArtworkTheme, VideoCategory } from '../types/crew';
import { MediaArtwork } from './MediaArtwork';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublish: (payload: {
    kind: 'video' | 'short';
    title: string;
    description: string;
    category: Exclude<VideoCategory, 'All'>;
    artworkTheme: ArtworkTheme;
    mediaUrl?: string;
  }) => void;
}

const CATEGORIES: Exclude<VideoCategory, 'All'>[] = [
  'Cinema',
  'Music',
  'Outdoors',
  'Food',
  'Street',
  'Design',
  'Tech',
];

const THEMES: { id: ArtworkTheme; label: string }[] = [
  { id: 'midnight-ember', label: 'Ember' },
  { id: 'slate-horizon', label: 'Slate' },
  { id: 'sand-terracotta', label: 'Amber' },
  { id: 'forest-mist', label: 'Forest' },
  { id: 'obsidian-gold', label: 'Gold' },
  { id: 'cobalt-studio', label: 'Cobalt' },
];

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  onPublish,
}) => {
  const [kind, setKind] = useState<'video' | 'short'>('video');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Exclude<VideoCategory, 'All'>>('Design');
  const [theme, setTheme] = useState<ArtworkTheme>('midnight-ember');
  const [mediaUrl, setMediaUrl] = useState<string | undefined>(undefined);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMediaUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onPublish({ kind, title, description, category, artworkTheme: theme, mediaUrl });
    setTitle('');
    setDescription('');
    setMediaUrl(undefined);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[115] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white dark:bg-[#141416] rounded-3xl border border-[#E5E5E0] dark:border-[#26262C] overflow-hidden shadow-2xl animate-crew-pop my-auto"
      >
        <div className="px-6 py-4 border-b border-[#E5E5E0] dark:border-[#242428] flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#111110] dark:text-[#F4F4F1]">
            Publish to CREW
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close upload modal"
            className="p-1.5 rounded-full text-[#62625B] dark:text-[#9A9A93] hover:bg-[#ECECE7] dark:hover:bg-[#232327] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Format Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#ECECE7] dark:bg-[#1D1D22]">
            <button
              type="button"
              onClick={() => setKind('video')}
              className={`inline-flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                kind === 'video'
                  ? 'bg-white dark:bg-[#292930] text-[#111110] dark:text-[#F4F4F1] shadow-sm'
                  : 'text-[#62625B] dark:text-[#9A9A93]'
              }`}
            >
              <PlaySquare className="w-4 h-4" />
              Video (16:9)
            </button>
            <button
              type="button"
              onClick={() => setKind('short')}
              className={`inline-flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                kind === 'short'
                  ? 'bg-white dark:bg-[#292930] text-[#111110] dark:text-[#F4F4F1] shadow-sm'
                  : 'text-[#62625B] dark:text-[#9A9A93]'
              }`}
            >
              <Film className="w-4 h-4" />
              Short (9:16)
            </button>
          </div>

          {/* Live Preview */}
          <div
            className={`relative rounded-2xl overflow-hidden bg-black mx-auto ${
              kind === 'video' ? 'aspect-video w-full' : 'aspect-[9/16] w-44'
            }`}
          >
            <MediaArtwork
              src={mediaUrl}
              alt="Upload preview"
              theme={theme}
              label={title || 'Your title preview'}
              sublabel={category}
              variant={kind === 'video' ? 'landscape' : 'vertical'}
            />
          </div>

          {/* Upload cover image or choose mood */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold bg-[#ECECE7] dark:bg-[#232327] text-[#111110] dark:text-[#F4F4F1] hover:opacity-90 cursor-pointer">
              <ImagePlus className="w-3.5 h-3.5" />
              Upload thumbnail
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            <div className="flex items-center gap-1.5 flex-wrap">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setMediaUrl(undefined);
                    setTheme(t.id);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                    !mediaUrl && theme === t.id
                      ? 'bg-[#FF4D2D] text-white'
                      : 'bg-[#F2F2EE] dark:bg-[#1E1E22] text-[#62625B] dark:text-[#9A9A93]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-[#62625B] dark:text-[#9A9A93]">
              Title
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={kind === 'video' ? 'Enter video title' : 'Enter Short title'}
              className="mt-1 w-full rounded-xl bg-[#F2F2EE] dark:bg-[#1E1E22] px-3.5 py-2.5 text-sm text-[#111110] dark:text-[#F4F4F1] placeholder:text-[#86867E] focus:outline-none focus:ring-2 focus:ring-[#FF4D2D]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-[#62625B] dark:text-[#9A9A93]">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Exclude<VideoCategory, 'All'>)}
                className="mt-1 w-full rounded-xl bg-[#F2F2EE] dark:bg-[#1E1E22] px-3.5 py-2.5 text-sm text-[#111110] dark:text-[#F4F4F1] focus:outline-none focus:ring-2 focus:ring-[#FF4D2D]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-[#62625B] dark:text-[#9A9A93]">
                Caption / Description
              </label>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell your CREW about it"
                className="mt-1 w-full rounded-xl bg-[#F2F2EE] dark:bg-[#1E1E22] px-3.5 py-2.5 text-sm text-[#111110] dark:text-[#F4F4F1] placeholder:text-[#86867E] focus:outline-none focus:ring-2 focus:ring-[#FF4D2D]"
              />
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-[#F7F7F5] dark:bg-[#18181C] border-t border-[#E5E5E0] dark:border-[#242428] flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-4 py-2 text-sm font-medium text-[#62625B] dark:text-[#9A9A93] hover:bg-[#ECECE7] dark:hover:bg-[#232327] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!title.trim()}
            className="rounded-full px-5 py-2 text-sm font-semibold bg-[#FF4D2D] text-white hover:bg-[#E63E20] disabled:opacity-40 cursor-pointer"
          >
            Publish {kind === 'video' ? 'Video' : 'Short'}
          </button>
        </div>
      </form>
    </div>
  );
};
