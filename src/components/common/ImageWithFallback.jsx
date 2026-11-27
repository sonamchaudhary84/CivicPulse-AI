import { useState } from 'react';
import { Camera } from 'lucide-react';

export default function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackTitle = 'Civic evidence photograph',
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EEF2F6] border border-[#E3E8EF] text-[#718096] p-6 text-center ${className}`}
        role="img"
        aria-label={alt || fallbackTitle}
      >
        <Camera className="w-7 h-7 mb-2 text-[#183153]/50" strokeWidth={1.75} />
        <p className="text-xs font-medium text-[#263445]">{fallbackTitle}</p>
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
}
