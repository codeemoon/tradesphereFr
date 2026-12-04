import { useMemo, useState } from 'react';
import { X, Save, PlusSquare, AlertCircle } from 'lucide-react';

const productUnits = ['PCS', 'KG', 'GRAM', 'LITRE', 'ML', 'PACK', 'BOX', 'BAG', 'BOTTLE', 'SACHET'];

const createForm = () => ({
  skuCode: '',
  name: '',
  description: '',
  brand: '',
  category: '',
  unit: 'PCS',
  packSize: '',
  packaging: '',
  hsnCode: '',
  imageUrl: '',
  mrp: '',
  sellingPrice: '',
  gstPercent: '',
});

const editForm = (product) => ({
  skuCode: product.skuCode || '',
  name: product.name || '',
  description: product.description || '',
  brand: product.brand || '',
  category: product.category || '',
  unit: product.unit || 'PCS',
  packSize: product.packSize || '',
  packaging: product.packaging || '',
  hsnCode: product.hsnCode || '',
  imageUrl: product.imageUrl || '',
  gstPercent: product.gstPercent != null ? String(product.gstPercent) : '',
  status: product.status || 'ACTIVE',
});

const mergeMasterOptions = (items, getName, currentValue) => {
  const names = items.map(getName).filter(Boolean);
  if (currentValue && !names.some((name) => name.toLowerCase() === currentValue.toLowerCase())) {
    names.unshift(currentValue);
  }
  return [...new Set(names)];
};

export default function ProductModal({
  onClose,
  onSubmit,
  product = null,
  brands = [],
  categories = [],
  packagings = [],
  loading = false,
}) {
  const isEdit = Boolean(product);
  const [formData, setFormData] = useState(() => isEdit ? editForm(product) : createForm());
  const [errorMsg, setErrorMsg] = useState('');
  const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20';

  const brandOptions = useMemo(
    () => mergeMasterOptions(brands, (item) => item?.brandName, product?.brand),
    [brands, product],
  );

  const categoryOptions = useMemo(
    () => mergeMasterOptions(categories, (item) => item?.name, product?.category),
    [categories, product],
  );

  const packagingOptions = useMemo(
    () => mergeMasterOptions(packagings, (item) => item?.name, product?.packaging),
    [packagings, product],
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setErrorMsg('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMsg('');

    const hasGst = formData.gstPercent !== '';
    const gstPercent = hasGst ? Number(formData.gstPercent) : null;
    if (hasGst && (!Number.isFinite(gstPercent) || gstPercent < 0 || gstPercent > 100)) {
      setErrorMsg('GST (%) must be between 0 and 100.');
      return;
    }

    if (!isEdit) {
      const mrp = Number(formData.mrp);
      const sellingPrice = Number(formData.sellingPrice);
      if (!Number.isFinite(mrp) || mrp <= 0) {
        setErrorMsg('MRP must be greater than zero.');
        return;
      }
      if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) {
        setErrorMsg('Selling price must be greater than zero.');
        return;
      }
      if (sellingPrice > mrp) {
        setErrorMsg('Selling price cannot be higher than MRP.');
        return;
      }
    }

    const payload = isEdit
      ? {
          name: formData.name.trim(),
          description: formData.description,
          brand: formData.brand,
          category: formData.category.trim(),
          unit: formData.unit,
          packSize: formData.packSize,
          packaging: formData.packaging,
          hsnCode: formData.hsnCode.trim() || null,
          imageUrl: formData.imageUrl,
          ...(hasGst ? { gstPercent } : {}),
          status: formData.status,
        }
      : {
          skuCode: formData.skuCode.trim(),
          name: formData.name.trim(),
          description: formData.description,
          brand: formData.brand,
          category: formData.category.trim(),
          unit: formData.unit,
          packSize: formData.packSize,
          packaging: formData.packaging,
          hsnCode: formData.hsnCode.trim() || null,
          imageUrl: formData.imageUrl,
          mrp: Number(formData.mrp),
          sellingPrice: Number(formData.sellingPrice),
          ...(hasGst ? { gstPercent } : {}),
        };

    try {
      await onSubmit(payload);
    } catch (error) {
      setErrorMsg(error.message || 'Unable to save product.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4 backdrop-blur-sm">
      <section className="flex max-h-[95vh] sm:max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-[#0D9488]/10 text-[#0D9488]">
              {isEdit ? <Save className="h-4 w-4 sm:h-5 sm:w-5" /> : <PlusSquare className="h-4 w-4 sm:h-5 sm:w-5" />}
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">{isEdit ? 'Update Product' : 'Add Product'}</h2>
              <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                {isEdit ? 'Update product details and status.' : 'Enter catalogue details, pack info and prices.'}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close"
            className="rounded-xl p-1.5 sm:p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700 shrink-0">
            <X className="h-5 w-5" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 overflow-y-auto p-4 sm:p-6 scrollbar-thin">
          {errorMsg && (
            <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span className="text-xs font-semibold">{errorMsg}</span>
            </div>
          )}

          <section>
            <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">Product details</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {!isEdit && (
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  SKU Code *
                  <input name="skuCode" required minLength={2} maxLength={40} pattern="[A-Za-z0-9][A-Za-z0-9_./-]{1,39}"
                    value={formData.skuCode} onChange={handleChange} placeholder="e.g. FERT-URE-50" className={inputClass} />
                </label>
              )}
              {isEdit && (
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  SKU Code
                  <input value={formData.skuCode} readOnly className={`${inputClass} bg-slate-100 text-slate-500`} />
                </label>
              )}
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                Name *
                <input name="name" required maxLength={150} value={formData.name} onChange={handleChange}
                  placeholder="Product name" className={inputClass} />
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                Brand
                <select name="brand" value={formData.brand} onChange={handleChange} className={inputClass}>
                  <option value="">Select brand (optional)</option>
                  {brandOptions.map((brandName) => (
                    <option key={brandName} value={brandName}>{brandName}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                Category *
                <select name="category" required value={formData.category} onChange={handleChange} className={inputClass}>
                  <option value="">
                    {categoryOptions.length === 0 ? 'No active categories available' : 'Select category'}
                  </option>
                  {categoryOptions.map((categoryName) => (
                    <option key={categoryName} value={categoryName}>{categoryName}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                Packaging
                <select name="packaging" value={formData.packaging} onChange={handleChange} className={inputClass}>
                  <option value="">Select packaging (optional)</option>
                  {packagingOptions.map((packagingName) => (
                    <option key={packagingName} value={packagingName}>{packagingName}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                Unit *
                <select name="unit" required value={formData.unit} onChange={handleChange} className={inputClass}>
                  {productUnits.map((unit) => <option key={unit} value={unit}>{unit}</option>)}
                </select>
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                Pack Size
                <input name="packSize" maxLength={50} value={formData.packSize} onChange={handleChange}
                  placeholder="e.g. 50 kg" className={inputClass} />
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                HSN Code
                <input name="hsnCode" pattern="[0-9]{4,8}" maxLength={8} value={formData.hsnCode} onChange={handleChange}
                  placeholder="4 to 8 digits" className={inputClass} />
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                GST (%)
                <input name="gstPercent" type="number" min="0" max="100" step="0.01"
                  value={formData.gstPercent} onChange={handleChange} placeholder="e.g. 18" className={inputClass} />
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-700 sm:col-span-2">
                Description
                <textarea name="description" rows={3} maxLength={1000} value={formData.description} onChange={handleChange}
                  placeholder="Product description" className={`${inputClass} resize-y`} />
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-700 sm:col-span-2">
                Image URL
                <input name="imageUrl" maxLength={500} value={formData.imageUrl} onChange={handleChange}
                  placeholder="https://..." className={inputClass} />
              </label>
            </div>
          </section>

          {isEdit ? (
            <label className="block space-y-1.5 text-xs font-semibold text-slate-700">
              Status *
              <select name="status" required value={formData.status} onChange={handleChange} className={inputClass}>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </label>
          ) : (
            <section>
              <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">Pricing</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  MRP *
                  <input name="mrp" type="number" required min="0.01" step="0.01" value={formData.mrp} onChange={handleChange}
                    placeholder="0.00" className={inputClass} />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Selling Price *
                  <input name="sellingPrice" type="number" required min="0.01" step="0.01" value={formData.sellingPrice} onChange={handleChange}
                    placeholder="0.00" className={inputClass} />
                </label>
              </div>
              <p className="mt-2 text-[11px] text-slate-500">Selling price must not exceed MRP. New products start as Active.</p>
            </section>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-70">
              {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
