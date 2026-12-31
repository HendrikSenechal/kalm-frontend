import { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import { photoUrl, toSquare } from '../lib/photo.js';
import { showError } from '../lib/toast.js';
import Avatar from './avatar.jsx';

/**
 * A photo to choose, by clicking it. `path`: the one there is. `value`: the new
 * file, or undefined when nothing changed. `children`: next to it.
 */
export default function PhotoField({ name, path, value, onChange, children }) {
  const input = useRef(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const choose = async (e) => {
    const [file] = e.target.files;
    // So the same one can be chosen again
    e.target.value = '';
    if (!file) return;
    try {
      const square = await toSquare(file);
      setPreview(URL.createObjectURL(square));
      onChange(square);
    } catch (err) {
      showError(err);
    }
  };

  const src = value ? preview : path ? photoUrl(path) : null;
  const label = src ? 'Change the photo' : 'Add a photo';
  return (
    <div>
      <div className="flex items-center gap-4">
        <button type="button" aria-label={label} title={label} onClick={() => input.current.click()} className="group/photo relative shrink-0 rounded-full">
          <Avatar name={name || '?'} src={src} className="size-20 text-2xl md:size-28 md:text-3xl" />
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/55 text-white opacity-0 transition group-hover/photo:opacity-100 group-focus-visible/photo:opacity-100 pointer-coarse:hidden"><Camera className="size-6" /></span>
          {/* Nothing to hover with on a phone */}
          <span className="absolute -right-0.5 -bottom-0.5 hidden size-7 items-center justify-center rounded-full border border-line bg-card text-ink pointer-coarse:flex"><Camera className="size-3.5" /></span>
        </button>
        {children}
        <input ref={input} type="file" accept="image/*" aria-label="Photo" className="hidden" onChange={choose} />
      </div>
    </div>
  );
}
