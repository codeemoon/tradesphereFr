import { useState } from 'react';
import toast from 'react-hot-toast';
import { activityService } from '../../services/activityService';
import ActivityModal from './ActivityModal';
import ActivityWorkFields from './ActivityWorkFields';
import {
  displayTypes, getDisplayProducts, inputClass, isSentBackPlan, labelClass, primaryButton, secondaryButton,
} from './activityConstants';

/** Finishes an activity in progress, or corrects rejected work or a plan that was sent back. */
export default function ActivityCompleteModal({ activity, onClose, onSaved }) {
  const isCorrection = activity.status === 'REJECTED';
  const isPlan = isSentBackPlan(activity);
  const isDisplay = activity.type === 'PRODUCT_DISPLAY_SETUP';
  const needsName = activity.type === 'PROMOTIONAL_SETUP' || activity.type === 'FESTIVAL_CAMPAIGN';
  // The backend refuses a product display without products, but keeps the saved ones when none are sent
  const savedProducts = getDisplayProducts(activity);
  const productsRequired = isDisplay && savedProducts.length === 0;
  const [photos, setPhotos] = useState([]);
  const [products, setProducts] = useState([]);
  const [displayType, setDisplayType] = useState(activity.displayType || '');
  const [promotionName, setPromotionName] = useState(activity.promotionName || '');
  const [description, setDescription] = useState(activity.description || '');
  const [error, setError] = useState('');
  const [phase, setPhase] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (phase) return;
    setError('');
    if (!isCorrection && photos.length === 0) {
      setError('Add at least one photo of the activity.');
      return;
    }
    if (productsRequired && products.length === 0) {
      setError('Add at least one product for a product display.');
      return;
    }

    try {
      // Fields that are left out keep their saved value
      const details = {};
      if (description.trim() !== (activity.description || '')) details.description = description.trim();
      if (isDisplay && displayType) details.displayType = displayType;
      if (needsName) details.promotionName = promotionName.trim();
      if (products.length > 0) {
        details.products = products.map((product) => ({ skuCode: product.id, quantity: Number(product.quantity) }));
      }
      if (photos.length > 0) {
        setPhase('Uploading photos...');
        details.photoFileIds = await activityService.uploadPhotos(photos);
      }
      setPhase('Submitting...');
      const saved = isCorrection
        ? await activityService.updateActivity(activity.id, details)
        : await activityService.completeActivity(activity.id, details);
      toast.success(isPlan ? 'Plan sent for approval again.' : 'Activity sent to your manager.');
      onSaved(saved);
    } catch (submitError) {
      setError(submitError.message || 'Unable to submit the activity.');
      setPhase('');
    }
  };

  return (
    <ActivityModal title={isPlan ? 'Correct plan' : isCorrection ? 'Correct activity' : 'Complete activity'}
      subtitle={[activity.activityNumber, activity.venueName].filter(Boolean).join(' · ')}
      onClose={onClose} busy={Boolean(phase)}>
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto p-5 scrollbar-thin">
          {isCorrection && activity.reviewRemarks && (
            <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700"><strong>Manager's remarks:</strong> {activity.reviewRemarks}</p>
          )}
          {isPlan && (
            <p className="text-xs text-slate-500">The place and date cannot be changed here. If they are wrong, make a new plan.</p>
          )}
          {isDisplay && (
            <label className={labelClass}>Display type *
              <select required value={displayType} onChange={(event) => setDisplayType(event.target.value)} className={inputClass}>
                <option value="">Select display type</option>
                {Object.entries(displayTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          )}
          {needsName && (
            <label className={labelClass}>{activity.type === 'FESTIVAL_CAMPAIGN' ? 'Campaign name *' : 'Promotion name *'}
              <input required pattern=".*\S.*" maxLength={150} value={promotionName}
                onChange={(event) => setPromotionName(event.target.value)} className={inputClass} />
            </label>
          )}
          {(!isPlan || isDisplay) && (
            <ActivityWorkFields photos={photos} onPhotosChange={setPhotos} photosRequired={!isCorrection} showPhotos={!isPlan}
              products={products} onProductsChange={setProducts} productsRequired={productsRequired} />
          )}
          {savedProducts.length > 0 && (
            <p className="text-xs text-slate-500">
              Saved products: {savedProducts.map((product) => `${product.productName} (${product.quantity ?? '—'})`).join(', ')}. Products added here replace them.
            </p>
          )}
          {isCorrection && !isPlan && <p className="text-xs text-slate-500">Leave photos empty to keep the ones already saved.</p>}
          <label className={labelClass}>Details
            <textarea rows={3} maxLength={1000} value={description} onChange={(event) => setDescription(event.target.value)}
              className={`${inputClass} resize-y`} />
          </label>
        </div>
        <div className="border-t border-slate-100 px-5 py-4">
          {error && <p role="alert" className="mb-3 text-sm font-semibold text-rose-600">{error}</p>}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} disabled={Boolean(phase)} className={secondaryButton}>Close</button>
            <button type="submit" disabled={Boolean(phase)} className={primaryButton}>{phase || (isPlan ? 'Send for approval' : 'Submit to manager')}</button>
          </div>
        </div>
      </form>
    </ActivityModal>
  );
}
