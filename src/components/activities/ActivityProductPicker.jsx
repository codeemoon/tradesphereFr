import { useEffect, useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { productService } from '../../services/productService';
import { inputClass, labelClass } from './activityConstants';

/** Search and choose products. products = [{ id, name, quantity, price }]; the price is editable with showPrice. */
export default function ActivityProductPicker({ products, onChange, required, showPrice = false }) {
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

  return (
    <div>
      <label className={labelClass}>
        Products {required ? '*' : '(optional)'}
        <input type="search" value={productSearch} onChange={(event) => setProductSearch(event.target.value)}
          placeholder="Search product name, SKU or brand" className={inputClass} />
      </label>
      {catalogueError && <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">{catalogueError}</p>}
      {productSearch.trim() && !catalogueError && (
        <div className="mt-1 max-h-44 overflow-y-auto rounded-xl border border-slate-200">
          {matches.length === 0 ? <p className="p-3 text-xs text-slate-500">No products found.</p> : matches.map((product) => (
            <button key={product.id} type="button"
              onClick={() => {
                onChange([...products, {
                  id: product.id, name: product.name, quantity: '1', price: product.sellingPrice ?? '',
                }]);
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
        <div key={product.id} className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs">
          <span className={`min-w-0 flex-1 truncate font-semibold text-slate-800 ${showPrice ? 'basis-full sm:basis-0' : ''}`}>{product.name}</span>
          <input type="number" min="1" max="100000" step="1" required value={product.quantity}
            aria-label={`Quantity of ${product.name}`}
            onChange={(event) => onChange(products.map((item) => (
              item.id === product.id ? { ...item, quantity: event.target.value } : item
            )))}
            className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-1.5" />
          {showPrice && (
            <label className="flex items-center gap-1 text-slate-500">
              × ₹
              <input type="number" min="0" step="0.01" required value={product.price} aria-label={`Price of ${product.name}`}
                onChange={(event) => onChange(products.map((item) => (
                  item.id === product.id ? { ...item, price: event.target.value } : item
                )))}
                className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-slate-900" />
            </label>
          )}
          <button type="button" aria-label={`Remove ${product.name}`}
            onClick={() => onChange(products.filter((item) => item.id !== product.id))}
            className="rounded-lg p-1 text-slate-400 hover:text-rose-600"><X className="h-4 w-4" /></button>
        </div>
      ))}
    </div>
  );
}
