import React, { useRef, useState } from 'react';

interface AvatarPickerProps {
  value: string;
  seedName: string;
  onChange: (newAvatarUrl: string) => void;
}

const DICEBEAR_STYLES = [
  { id: 'avataaars', label: '3D Character' },
  { id: 'notionists', label: 'Studio Sketch' },
  { id: 'adventurer', label: 'Illustrated' },
  { id: 'lorelei', label: 'Portrait' },
  { id: 'fun-emoji', label: 'Fun Emoji' },
  { id: 'bottts-neutral', label: 'Bot Avatar' },
];

export const buildDicebearAvatar = (style: string, seed: string) =>
  `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(seed || 'WorkSyncUser')}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;

/**
 * Compress uploaded image to 256x256 JPEG data URL so it stores cleanly in MongoDB.
 */
const compressImageToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));

        // Center-crop square
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Unable to read file'));
    reader.readAsDataURL(file);
  });
};

/**
 * Reusable Profile Picture Upload & Animated/Illustrated DiceBear Avatar Picker.
 */
const AvatarPicker: React.FC<AvatarPickerProps> = ({ value, seedName, onChange }) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [salt, setSalt] = useState(0);
  const [uploadError, setUploadError] = useState('');

  const effectiveSeed = `${seedName || 'WorkSync'}${salt > 0 ? `-${salt}` : ''}`;
  const previewUrl = value || buildDicebearAvatar('avataaars', effectiveSeed);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image (JPG, PNG, WEBP).');
      return;
    }

    try {
      const dataUrl = await compressImageToDataUrl(file);
      onChange(dataUrl);
    } catch {
      setUploadError('Unable to process this image. Please try another photo.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="p-3 rounded-3 border bg-body-tertiary">
      <div className="d-flex align-items-center gap-3 flex-wrap">
        <img
          src={previewUrl}
          alt="Profile Avatar"
          className="rounded-circle border border-2 border-primary-subtle object-fit-cover shadow-sm flex-shrink-0 bg-white"
          style={{ width: 64, height: 64 }}
        />

        <div className="flex-grow-1 min-w-0">
          <div className="d-flex align-items-center gap-2 flex-wrap mb-2">
            <button
              type="button"
              className="btn btn-sm btn-primary rounded-pill px-3 fw-semibold d-inline-flex align-items-center gap-1.5"
              onClick={() => fileRef.current?.click()}
            >
              <i className="bi bi-camera-fill"></i>
              <span>Upload Photo</span>
            </button>

            <button
              type="button"
              className="btn btn-sm btn-outline-secondary rounded-pill px-3 fw-semibold d-inline-flex align-items-center gap-1.5"
              onClick={() => {
                const nextSalt = salt + 1;
                setSalt(nextSalt);
                onChange(buildDicebearAvatar('avataaars', `${seedName || 'WorkSync'}-${nextSalt}`));
              }}
            >
              <i className="bi bi-shuffle"></i>
              <span>Random Avatar</span>
            </button>

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="d-none"
              onChange={handleFileChange}
            />
          </div>

          {/* Preset DiceBear Style Strip */}
          <div className="d-flex align-items-center gap-2 flex-wrap">
            {DICEBEAR_STYLES.map((st) => {
              const url = buildDicebearAvatar(st.id, effectiveSeed);
              const isSelected = value === url;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onChange(url)}
                  title={st.label}
                  className={`p-0.5 rounded-circle border-2 bg-white transition-all ${
                    isSelected ? 'border-primary shadow-sm' : 'border-transparent opacity-75'
                  }`}
                  style={{ width: 34, height: 34, overflow: 'hidden' }}
                >
                  <img src={url} alt={st.label} className="w-100 h-100 rounded-circle object-fit-cover" />
                </button>
              );
            })}
          </div>
          {uploadError && <div className="text-danger small mt-1">{uploadError}</div>}
        </div>
      </div>
    </div>
  );
};

export default AvatarPicker;

