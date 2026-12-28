import { useEffect, useMemo, useState } from 'react';
import { Camera, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { productService } from '../../services/productService';
import { MAX_PHOTOS, inputClass, labelClass } from './activityConstants';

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
  const [catalogue, setCatalogue] = useState([]);
  const [catalogueError, setCatalogueError] = useState('');
  const [productSearch, setProductSearch] = useState('');

  useEffect(() => {
    let active = true;
    productService.getAllProducts()
      .then((list) => {
        if (!Array.isArray(list)) throw new Error('Backend returned an unexpected product list.');
        if (active) setCatalogue(list.filter((product) => product.id && product.status === 'ACTIVE'));
      })
      .catch((error) => {
        if (active) setCatalogueError(error.message || 'Unable to load products.');
      });
    return () => { active = false; };
  }, []);

  const matches = useMemo(() => {
    const query = productSearch.trim().toLowerCase();
    if (!query) return [];
    const chosen = new Set(products.map((product) => product.id));
    return catalogue
      .filter((product) => !chosen.has(product.id)
        && [product.name, product.skuCode, product.brand].some((value) => value?.toLowerCase().includes(query)))
      .slice(0, 8);
  }, [catalogue, productSearch, products]);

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

      <div>
        <label className={labelClass}>
          Products {productsRequired ? '*' : '(optional)'}
          <input type="search" value={productSearch} onChange={(event) => setProductSearch(event.target.value)}
            placeholder="Search product name, SKU or brand" className={inputClass} />
        </label>
        {catalogueError && <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">{catalogueError}</p>}
        {productSearch.trim() && !catalogueError && (
          <div className="mt-1 max-h-44 overflow-y-auto rounded-xl border border-slate-200">
            {matches.length === 0 ? <p className="p-3 text-xs text-slate-500">No products found.</p> : matches.map((product) => (
              <button key={product.id} type="button"
                onClick={() => {
                  onProductsChange([...products, { id: product.id, name: product.name, quantity: '1' }]);
                  setProductSearch('');
                }}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-slate-50">
                <span><strong className="text-slate-800">{product.name}</strong> <span className="text-slate-500">{product.skuCode}</span></span>
                <Plus className="h-4 w-4 shrink-0 text-[#0D9488]" />
              </button>
            ))}
          </div>
        )}
        {products.map((product) => (
          <div key={product.id} className="mt-2 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs">
            <span className="min-w-0 flex-1 truncate font-semibold text-slate-800">{product.name}</span>
            <input type="number" min="1" max="100000" step="1" required value={product.quantity}
              aria-label={`Quantity of ${product.name}`}
              onChange={(event) => onProductsChange(products.map((item) => (
                item.id === product.id ? { ...item, quantity: event.target.value } : item
              )))}
              className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-1.5" />
            <button type="button" aria-label={`Remove ${product.name}`}
              onClick={() => onProductsChange(products.filter((item) => item.id !== product.id))}
              className="rounded-lg p-1 text-slate-400 hover:text-rose-600"><X className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </>
  );
}
