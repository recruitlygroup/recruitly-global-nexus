// Real-photo slot. Loads /images/photos/<file>; falls back to a neutral block if the file is missing,
// so the layout never shows a broken image icon.
import { useState } from "react";

interface Props { file: string; alt: string; className?: string; }

// Photos are stored as WebP (about 20x smaller than the original JPGs). Callers may still pass "name.jpg".
const toWebp = (f: string) => f.replace(/\.jpe?g$/i, ".webp");

const PhotoSlot = ({ file, alt, className = "" }: Props) => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div role="img" aria-label={alt} className={`bg-slate-200 text-slate-500 flex items-center justify-center text-xs font-semibold p-3 text-center ${className}`}>
        {alt}
      </div>
    );
  }
  return <img src={`/images/photos/${toWebp(file)}`} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} className={`object-cover ${className}`} />;
};

export default PhotoSlot;
