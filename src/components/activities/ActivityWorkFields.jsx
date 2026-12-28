import { useEffect, useState } from 'react';
import { Camera, X } from 'lucide-react';
import toast from 'react-hot-toast';
import ActivityProductPicker from './ActivityProductPicker';
import { MAX_PHOTOS, labelClass } from './activityConstants';

const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];

function PhotoPreview({ file, onRemove }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return (
    <div className="relative h-20 w-20 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
      {url && <img src={url} alt={file.name} className="h-full w-full object-cover" />}
      <button type="button" onClick={onRemove} aria-label={`Remove ${file.name}`}
        className="absolute right-1 top-1 rounded-full bg-slate-900/70 p-0.5 text-white">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/** Photos and products of the work. A plan has no photos yet (showPhotos = false). products = [{ id, name, quantity }] */
export default function ActivityWorkFields({
  photos, onPhotosChange, products, onProductsChange, productsRequired, photosRequired = true, showPhotos = true,
}) {
  const addPhotos = (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    const valid = files.filter((file) => {
      if (!PHOTO_TYPES.includes(file.type)) {
        toast.error(`${file.name}: only JPEG, PNG, WEBP or HEIC photos are allowed.`);
        return false;
      }
      if (file.size > MAX_PHOTO_BYTES) {
        toast.error(`${file.name}: the photo must be 10 MB or smaller.`);
        return false;
      }
      return true;
    });
    if (photos.length + valid.length > MAX_PHOTOS) toast.error(`At most ${MAX_PHOTOS} photos are allowed.`);
    onPhotosChange([...photos, ...valid].slice(0, MAX_PHOTOS));
  };

  return (
    <>
      {showPhotos && <div>
        <p className={labelClass}>Photos of the activity {photosRequired ? '*' : '(replaces the old photos)'}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {photos.map((file, index) => (
            <PhotoPreview key={`${file.name}-${file.lastModified}-${index}`} file={file}
              onRemove={() => onPhotosChange(photos.filter((_, position) => position !== index))} />
          ))}
          {photos.length < MAX_PHOTOS && (
            <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-slate-300 text-[11px] font-semibold text-slate-500 focus-within:ring-2 focus-within:ring-[#0D9488]/40 hover:border-[#0D9488] hover:text-[#0D9488]">
              <Camera className="h-5 w-5" /> Add photo
              <input type="file" accept={PHOTO_TYPES.join(',')} capture="environment" onChange={addPhotos} className="sr-only" />
            </label>
          )}
        </div>
      </div>}

      <ActivityProductPicker products={products} onChange={onProductsChange} required={productsRequired} />
    </>
  );
}
