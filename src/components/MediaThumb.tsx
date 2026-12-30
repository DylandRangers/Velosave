import React, { useEffect, useState } from 'react';
import { Film, Image as ImageIcon, Music } from 'lucide-react';

interface MediaThumbProps {
  src: string;
  alt: string;
  kind?: 'video' | 'image' | 'audio';
  className?: string;
}

export const MediaThumb: React.FC<MediaThumbProps> = ({
  src,
  alt,
  kind = 'image',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200 p-4 text-center text-slate-500 dark:from-slate-800 dark:to-slate-900 dark:text-slate-400 ${className}`}
      >
        {kind === 'audio' ? (
          <Music className="h-7 w-7 text-blue-600 dark:text-blue-400" aria-hidden="true" />
        ) : kind === 'video' ? (
          <Film className="h-7 w-7 text-blue-600 dark:text-blue-400" aria-hidden="true" />
        ) : (
          <ImageIcon className="h-7 w-7 text-blue-600 dark:text-blue-400" aria-hidden="true" />
        )}
        <span className="line-clamp-2 text-xs font-medium">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
