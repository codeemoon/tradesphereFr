import { useState } from 'react';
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
  hsnCode: '',
  imageUrl: '',
  mrp: '',
  sellingPrice: '',
  taxPercent: '0',
});

const editForm = (product) => ({
  skuCode: product.skuCode || '',
  name: product.name || '',
  description: product.description || '',
  brand: product.brand || '',
  category: product.category || '',
  unit: product.unit || 'PCS',
  packSize: product.packSize || '',
  hsnCode: product.hsnCode || '',
  imageUrl: product.imageUrl || '',
  status: product.status || 'ACTIVE',
});

export default function ProductModal({ onClose, onSubmit, product = null, loading = false }) {
  const isEdit = Boolean(product);
  const [formData, setFormData] = useState(() => isEdit ? editForm(product) : createForm());
  const [errorMsg, setErrorMsg] = useState('');
  const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20';

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setErrorMsg('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMsg('');

    if (!isEdit) {
      const mrp = Number(formData.mrp);
      const sellingPrice = Number(formData.sellingPrice);
      const taxPercent = Number(formData.taxPercent);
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
      if (!Number.isFinite(taxPercent) || taxPercent < 0 || taxPercent > 100) {
        setErrorMsg('Tax percent must be between 0 and 100.');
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
          hsnCode: formData.hsnCode.trim() || null,
          imageUrl: formData.imageUrl,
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
          hsnCode: formData.hsnCode.trim() || null,
          imageUrl: formData.imageUrl,
          mrp: Number(formData.mrp),
          sellingPrice: Number(formData.sellingPrice),
          taxPercent: Number(formData.taxPercent),
        };

    try {
      await onSubmit(payload);
    } catch (error) {
      setErrorMsg(error.message || 'Unable to save product.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <section className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0D9488]/10 text-[#0D9488]">
              {isEdit ? <Save className="h-5 w-5" /> : <PlusSquare className="h-5 w-5" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">{isEdit ? 'Update Product' : 'Add Product'}</h2>
              <p className="text-xs text-slate-500">
                {isEdit ? 'Update product details and status.' : 'Enter catalogue details, pack information and prices.'}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close"
            className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5 overflow-y-auto p-5 sm:p-6">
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
                <input name="brand" maxLength={100} value={formData.brand} onChange={handleChange}
                  placeholder="Brand name" className={inputClass} />
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                Category *
                <input name="category" required maxLength={100} value={formData.category} onChange={handleChange}
                  placeholder="Product category" className={inputClass} />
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                <label className="space-y-1.5 text-xs font-semibold text-slate-700">
                  Tax Percent *
                  <input name="taxPercent" type="number" required min="0" max="100" step="0.01" value={formData.taxPercent} onChange={handleChange}
                    placeholder="e.g. 18" className={inputClass} />
                </label>
              </div>
              <p className="mt-2 text-[11px] text-slate-500">Selling price is before tax and must not exceed MRP. New products start as Active.</p>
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
