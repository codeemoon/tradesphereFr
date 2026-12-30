import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Download,
  Eye,
  LoaderCircle,
  Minus,
  Plus,
  RefreshCw,
  ShoppingCart,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { beatService } from '../../services/beatService';
import { getBeatOutletDetails, outletService } from '../../services/outletService';
import { orderService } from '../../services/orderService';
import { productService } from '../../services/productService';
import { visitService } from '../../services/visitService';
import { supplyChainService } from '../../services/supplyChainService';
import PageHeader from '../../components/ui/PageHeader';

const orderTakerRoles = ['SALES_REPRESENTATIVE', 'SUPERVISOR', 'SALES_OFFICER'];
const teamOnlyViewerRoles = ['ADMIN', 'NATIONAL_HEAD', 'REGIONAL_MANAGER', 'AREA_MANAGER'];
const orderViewerRoles = [
  'ADMIN',
  'NATIONAL_HEAD',
  'REGIONAL_MANAGER',
  'AREA_MANAGER',
  ...orderTakerRoles,
];
const paymentModes = ['CASH', 'UPI', 'CARD', 'CREDIT', 'BANK_TRANSFER'];
const orderStatuses = [
  'DRAFT',
  'PLACED',
  'SUBMITTED',
  'PARTIALLY_FULFILLED',
  'DELIVERED',
  'CANCELLED',
  'RETURNED',
];

const getTodayInIndia = () => new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date());

const getInitialDateRange = () => {
  const toDate = getTodayInIndia();
  const from = new Date(`${toDate}T00:00:00Z`);
  from.setUTCDate(from.getUTCDate() - 29);
  return { fromDate: from.toISOString().slice(0, 10), toDate };
};

const formatCurrency = (amount) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
}).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(date));
};

const displayStatus = (status) => (status || 'UNKNOWN').replaceAll('_', ' ');

const ORDER_STATUS_COLORS = {
  DRAFT: 'bg-slate-100 text-slate-600',
  PLACED: 'bg-blue-50 text-blue-700 border border-blue-200',
  SUBMITTED: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
  PARTIALLY_FULFILLED: 'bg-cyan-50 text-cyan-700 border border-cyan-200',
  DELIVERED: 'bg-green-50 text-green-700 border border-green-200',
  CANCELLED: 'bg-slate-100 text-slate-500 border border-slate-200',
  RETURNED: 'bg-orange-50 text-orange-700 border border-orange-200',
};

const ALLOWED_TRANSITIONS = {
  DRAFT: ['SUBMITTED', 'CANCELLED'],
  SUBMITTED: ['PLACED', 'PARTIALLY_FULFILLED', 'DELIVERED', 'CANCELLED'],
  PLACED: ['PARTIALLY_FULFILLED', 'DELIVERED'],
  PARTIALLY_FULFILLED: ['DELIVERED'],
};

const PAYMENT_STATUS_COLORS = {
  PENDING: 'bg-amber-50 text-amber-700 border border-amber-200',
  PARTIAL: 'bg-blue-50 text-blue-700 border border-blue-200',
  PAID: 'bg-green-50 text-green-700 border border-green-200',
  REFUNDED: 'bg-slate-100 text-slate-600 border border-slate-200',
  FAILED: 'bg-rose-50 text-rose-700 border border-rose-200',
};

// The backend rejects payments on orders in these statuses.
const PAYMENT_BLOCKED_STATUSES = ['DRAFT', 'CANCELLED', 'RETURNED'];

const isMongoObjectId = (value) => typeof value === 'string' && /^[a-f\d]{24}$/i.test(value.trim());

const makeClientOrderId = () => (
  globalThis.crypto?.randomUUID?.()
  || `order-${Date.now()}-${Math.random().toString(16).slice(2)}`
);

const fieldClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100 disabled:bg-slate-50';

export default function OrdersPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const canCreateOrders = orderTakerRoles.includes(currentUser?.role);
  const canViewOrders = orderViewerRoles.includes(currentUser?.role);
  // Admin always sees every order, so the team picker is not shown or loaded.
  const isAdmin = currentUser?.role === 'ADMIN';
  const teamOnlyViewer = teamOnlyViewerRoles.includes(currentUser?.role);
  const [products, setProducts] = useState([]);
  const [distributors, setDistributors] = useState([]);
  const [outlets, setOutlets] = useState([]);
  const [activeVisits, setActiveVisits] = useState([]);
  const [orders, setOrders] = useState([]);
  const [orderTotals, setOrderTotals] = useState({ totalOrders: 0, orderValue: 0, pendingAmount: 0 });
  const [teamMembers, setTeamMembers] = useState([]);
  const [teamPageInfo, setTeamPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 });
  const [teamPath, setTeamPath] = useState([]);
  const [activeTab, setActiveTab] = useState(teamOnlyViewer ? 'team' : 'my');
  const [hasTeam, setHasTeam] = useState(false);
  const [teamRootChecked, setTeamRootChecked] = useState(false);
  const [teamLoading, setTeamLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [pageInfo, setPageInfo] = useState({ page: 0, size: 20, totalPages: 0, totalElements: 0 });
  const [page, setPage] = useState(0);
  const [teamPage, setTeamPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [listLoading, setListLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [error, setError] = useState('');
  const [resourceWarning, setResourceWarning] = useState('');
  const [notice, setNotice] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [productSearch, setProductSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [appliedStatusFilter, setAppliedStatusFilter] = useState('');
  const [orderNumberFilter, setOrderNumberFilter] = useState('');
  const [appliedOrderNumber, setAppliedOrderNumber] = useState('');
  const [dateRange, setDateRange] = useState(getInitialDateRange);
  const [appliedRange, setAppliedRange] = useState(getInitialDateRange);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [selectedOutletId, setSelectedOutletId] = useState('');
  const [selectedVisitId, setSelectedVisitId] = useState('');
  const [quantities, setQuantities] = useState({});
  const [paymentMode, setPaymentMode] = useState('');
  const [paidAmount, setPaidAmount] = useState('');
  const [paymentReference, setPaymentReference] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState('');
  const [remarks, setRemarks] = useState('');
  const [saveAsDraft, setSaveAsDraft] = useState(false);
  const [pricePreview, setPricePreview] = useState(null);
  const [previewSignature, setPreviewSignature] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(null);
  const [cancelModal, setCancelModal] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [paymentModal, setPaymentModal] = useState(null);
  const [paymentSaving, setPaymentSaving] = useState(false);
  const [outletCodesById, setOutletCodesById] = useState({});
  const outletCodeCacheRef = useRef({});
  const [viewOrder, setViewOrder] = useState(null);
  const [viewOrderLoading, setViewOrderLoading] = useState(false);

  const basketItems = useMemo(
    () => Object.entries(quantities)
      .filter(([, quantity]) => quantity > 0)
      .map(([skuCode, quantity]) => ({ skuCode, quantity })),
    [quantities],
  );
  const selectedVisit = activeVisits.find((visit) => visit.visitId === selectedVisitId);
  const selectedOutlet = outlets.find((outlet) => outlet.id === selectedOutletId);
  const matchedDistributor = useMemo(() => {
    if (!selectedOutlet) return null;
    const code = selectedOutlet.outletCode;
    if (!code) return null;
    return distributors.find((d) => d.associatedOutlets?.includes(code)) || null;
  }, [selectedOutlet, distributors]);
  const currentTeamMember = teamPath.length > 0 ? teamPath[teamPath.length - 1] : null;
  const currentTab = teamOnlyViewer ? 'team' : activeTab;
  const availableProducts = useMemo(() => {
    const query = productSearch.trim().toLowerCase();
    return products.filter((product) => (
      !query
      || [product.name, product.skuCode, product.brand, product.category]
        .some((value) => value?.toLowerCase().includes(query))
    ));
  }, [products, productSearch]);
  const orderSignature = useMemo(
    () => JSON.stringify({
      outletCode: selectedOutletId,
      items: basketItems,
    }),
    [basketItems, selectedOutletId],
  );
  const previewIsCurrent = Boolean(pricePreview && previewSignature === orderSignature);
  const loadedOutletCodeMap = useMemo(() => {
    const map = {};
    outlets.forEach((outlet) => {
      if (outlet?.id && outlet?.outletCode) {
        map[outlet.id] = outlet.outletCode;
      }
    });
    return map;
  }, [outlets]);
  const resolveOrderOutletCode = (order) => {
    const ref = order?.outletCode;
    if (!ref) return '';
    if (!isMongoObjectId(ref)) return ref;
    return loadedOutletCodeMap[ref] || outletCodesById[ref] || '';
  };

  const loadResources = useCallback(async () => {
    setLoading(true);
    setError('');
    setResourceWarning('');
    if (!canCreateOrders) {
      setLoading(false);
      return;
    }

    const today = getTodayInIndia();
    const [productResult, beatResult, visitResult, distributorResult] = await Promise.allSettled([
      productService.getAllProducts(),
      beatService.getMyBeats(),
      visitService.getVisitsForDate(today),
      supplyChainService.getDistributors(),
    ]);

    const resourceErrors = [];
    if (productResult.status === 'fulfilled' && Array.isArray(productResult.value)) {
      setProducts(productResult.value.filter((product) => product.status === 'ACTIVE'));
    } else {
      setProducts([]);
      resourceErrors.push(
        productResult.status === 'rejected'
          ? `Products: ${productResult.reason.message || 'unable to load'}`
          : 'Products: backend returned an unexpected response',
      );
    }

    if (beatResult.status === 'fulfilled' && Array.isArray(beatResult.value)) {
      const assignedBeats = beatResult.value.filter((beat) => beat && beat.beatStatus !== 'INACTIVE');
      if (assignedBeats.length === 0) {
        setOutlets([]);
        setSelectedOutletId('');
      } else {
        const beatOutletResults = await Promise.allSettled(
          assignedBeats.map(async (beat) => ({
            beat,
            details: await getBeatOutletDetails(beat),
          })),
        );
        const outletsById = new Map();
        let failedBeatLookups = 0;

        beatOutletResults.forEach((result) => {
          if (result.status !== 'fulfilled') {
            failedBeatLookups += 1;
            return;
          }
          const { beat, details } = result.value;
          details.outlets.forEach((outlet) => {
            if (outlet?.status !== 'ACTIVE' || !outlet.id) return;
            if (!outletsById.has(outlet.id)) {
              outletsById.set(outlet.id, {
                ...outlet,
                city: outlet.city || outlet.address?.city || '',
                beatId: outlet.beatId || beat.beatId,
              });
            }
          });
        });

        const assignedOutlets = [...outletsById.values()].sort((a, b) => (
          (a.name || '').localeCompare(b.name || '')
        ));
        setOutlets(assignedOutlets);
        setSelectedOutletId((currentId) => (
          assignedOutlets.some((outlet) => outlet.id === currentId) ? currentId : ''
        ));

        if (failedBeatLookups > 0 && assignedOutlets.length === 0) {
          resourceErrors.push('Outlets: unable to load outlets for your assigned beats');
        }
      }
    } else {
      setOutlets([]);
      setSelectedOutletId('');
      resourceErrors.push(
        beatResult.status === 'rejected'
          ? `Assigned beats: ${beatResult.reason.message || 'unable to load'}`
          : 'Assigned beats: backend returned an unexpected response',
      );
    }

    if (visitResult.status === 'fulfilled' && Array.isArray(visitResult.value)) {
      setActiveVisits(visitResult.value.filter((visit) => (
        visit.userId === currentUser?.id
        && visit.status === 'IN_PROGRESS'
        && Array.isArray(visit.outletVisits)
      )));
    } else {
      setActiveVisits([]);
      setResourceWarning(
        visitResult.status === 'rejected'
          ? `Could not load active visits to link to an order: ${visitResult.reason.message || 'request failed'}. You can still create an order without linking a visit.`
          : 'Could not load active visits to link to an order. You can still create an order without linking a visit.',
      );
    }

    if (distributorResult.status === 'fulfilled' && Array.isArray(distributorResult.value)) {
      setDistributors(distributorResult.value);
    } else {
      setDistributors([]);
    }

    setError(resourceErrors.join('. '));
    setLoading(false);
  }, [canCreateOrders, currentUser?.id]);

  const loadOrders = useCallback(async () => {
    if (!canViewOrders) return;
    if (currentTab === 'team' && teamRootChecked && !hasTeam && !teamOnlyViewer) return;
    setListLoading(true);
    setError('');
    try {
      const result = await orderService.getTeamOrders({
        ...appliedRange,
        status: appliedStatusFilter,
        orderNumber: appliedOrderNumber.trim(),
        page,
        size: pageInfo.size,
        myOrdersOnly: currentTab === 'my',
        includeTeam: true,
        ...(currentTab === 'team' && currentTeamMember ? { memberId: currentTeamMember.id } : {}),
      });
      if (!result || !Array.isArray(result.items) || !result.totals) {
        throw new Error('The orders API returned an unexpected response.');
      }
      setOrders(result.items);
      setOrderTotals(result.totals);
      setPageInfo({
        page: result.page ?? page,
        size: result.size ?? pageInfo.size,
        totalPages: result.totalPages ?? 0,
        totalElements: result.totalElements ?? 0,
      });
    } catch (requestError) {
      setOrders([]);
      setOrderTotals({ totalOrders: 0, orderValue: 0, pendingAmount: 0 });
      setError(requestError.message || 'Unable to load orders.');
    } finally {
      setListLoading(false);
    }
  }, [
    appliedOrderNumber,
    appliedRange,
    appliedStatusFilter,
    canViewOrders,
    currentTeamMember,
    currentTab,
    hasTeam,
    page,
    pageInfo.size,
    teamRootChecked,
    teamOnlyViewer,
  ]);

  const loadTeamMembers = useCallback(async () => {
    if (!canViewOrders || isAdmin) return;
    setTeamLoading(true);
    try {
      const result = await orderService.getTeamMembers({
        ...appliedRange,
        status: appliedStatusFilter,
        orderNumber: appliedOrderNumber.trim(),
        memberId: currentTeamMember?.id,
        page: teamPage,
        size: 20,
      });
      if (!result || !Array.isArray(result.items)) {
        throw new Error('The team members API returned an unexpected response.');
      }
      setTeamMembers(result.items);
      setTeamPageInfo({
        page: result.page ?? teamPage,
        totalPages: result.totalPages ?? 0,
        totalElements: result.totalElements ?? 0,
      });
      if (!currentTeamMember) {
        setHasTeam(result.totalElements > 0);
        setTeamRootChecked(true);
        if (result.totalElements === 0 && !teamOnlyViewer) setActiveTab('my');
      }
    } catch (requestError) {
      setTeamMembers([]);
      setError(requestError.message || 'Unable to load team members.');
      if (!currentTeamMember) setTeamRootChecked(true);
    } finally {
      setTeamLoading(false);
    }
  }, [
    appliedOrderNumber,
    appliedRange,
    appliedStatusFilter,
    canViewOrders,
    currentTeamMember,
    isAdmin,
    teamOnlyViewer,
    teamPage,
  ]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadResources();
  }, [loadResources]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadTeamMembers();
  }, [loadTeamMembers]);

  useEffect(() => {
    const missingOutletIds = [...new Set(
      orders
        .map((order) => order?.outletCode)
        .filter((ref) => (
          isMongoObjectId(ref)
          && !loadedOutletCodeMap[ref]
          && !Object.prototype.hasOwnProperty.call(outletCodeCacheRef.current, ref)
        )),
    )];

    if (missingOutletIds.length === 0) return undefined;

    let active = true;
    const resolveOutletCodes = async () => {
      const chunkSize = 6;
      for (let index = 0; index < missingOutletIds.length; index += chunkSize) {
        if (!active) return;
        const chunk = missingOutletIds.slice(index, index + chunkSize);
        const results = await Promise.allSettled(
          chunk.map(async (id) => {
            const detail = await outletService.getOutletById(id);
            return [id, detail?.outletCode || ''];
          }),
        );

        if (!active) return;
        const batchUpdates = {};
        results.forEach((result) => {
          if (result.status === 'fulfilled') {
            const [id, code] = result.value;
            outletCodeCacheRef.current[id] = code;
            batchUpdates[id] = code;
          }
        });

        if (Object.keys(batchUpdates).length > 0) {
          setOutletCodesById((prev) => ({ ...prev, ...batchUpdates }));
        }
      }
    };

    void resolveOutletCodes();

    return () => {
      active = false;
    };
  }, [orders, loadedOutletCodeMap]);

  const resetForm = () => {
    setShowOrderForm(false);
    setSelectedOutletId('');
    setSelectedVisitId('');
    setQuantities({});
    setPaymentMode('');
    setPaidAmount('');
    setPaymentReference('');
    setDeliveryAddress('');
    setExpectedDeliveryDate('');
    setRemarks('');
    setSaveAsDraft(false);
    setPricePreview(null);
    setPreviewSignature('');
    setFeedback(null);
  };

  const setQuantity = (skuCode, nextQuantity) => {
    setQuantities((current) => {
      const next = { ...current };
      if (nextQuantity < 1) {
        delete next[skuCode];
      } else {
        next[skuCode] = nextQuantity;
      }
      return next;
    });
    setPricePreview(null);
    setPreviewSignature('');
  };

  const handleVisitChange = (visitId) => {
    setSelectedVisitId(visitId);
    const visit = activeVisits.find((item) => item.visitId === visitId);
    const outletCode = visit?.outletCodes?.[0];
    const matchingOutlet = outlets.find((outlet) => (
      outlet.id === outletCode || outlet.outletCode === outletCode
    ));
    if (matchingOutlet) {
      setSelectedOutletId(matchingOutlet.id);
    }
    setPricePreview(null);
    setPreviewSignature('');
  };

  const handlePreview = async () => {
    if (!canCreateOrders) return;
    if (!selectedOutletId) {
      setFeedback({ type: 'error', text: 'Select an outlet before previewing the order.' });
      return;
    }
    if (basketItems.length === 0) {
      setFeedback({ type: 'error', text: 'Add at least one product to the order.' });
      return;
    }

    setPreviewLoading(true);
    setFeedback(null);
    try {
      const result = await orderService.previewOrder({
        outletCode: selectedOutletId,
        items: basketItems,
      });
      if (!result || !Array.isArray(result.items) || result.grandTotal == null) {
        throw new Error('The order preview API returned an unexpected response.');
      }
      setPricePreview(result);
      setPreviewSignature(orderSignature);
    } catch (requestError) {
      setPricePreview(null);
      setPreviewSignature('');
      setFeedback({ type: 'error', text: requestError.message || 'Unable to preview order prices.' });
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleCreateOrder = async (event) => {
    event.preventDefault();
    if (!canCreateOrders) return;
    if (!selectedOutletId || !selectedOutlet) {
      setFeedback({ type: 'error', text: 'Select an active outlet.' });
      return;
    }
    if (basketItems.length === 0) {
      setFeedback({ type: 'error', text: 'Add at least one product.' });
      return;
    }
    if (!previewIsCurrent) {
      setFeedback({ type: 'error', text: 'Review the latest server-calculated prices before placing the order.' });
      return;
    }
    if (Number(paidAmount || 0) > 0 && !paymentMode) {
      setFeedback({ type: 'error', text: 'Select a payment mode when recording an amount paid.' });
      return;
    }
    if (Number(paidAmount || 0) > Number(pricePreview.grandTotal)) {
      setFeedback({ type: 'error', text: 'Amount paid cannot exceed the order total.' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const result = await orderService.createOrder({
        clientOrderId: makeClientOrderId(),
        outletCode: selectedOutlet.id,
        visitId: selectedVisit?.visitId || undefined,
        beatId: selectedVisit?.beatId || selectedOutlet.beatId || undefined,
        items: basketItems,
        expectedGrandTotal: pricePreview.grandTotal,
        paymentMode: paymentMode || undefined,
        paidAmount: paidAmount ? Number(paidAmount) : undefined,
        paymentReference: paymentReference.trim() || undefined,
        deliveryAddress: deliveryAddress.trim() || undefined,
        expectedDeliveryDate: expectedDeliveryDate || undefined,
        remarks: remarks.trim() || undefined,
        saveAsDraft,
      });
      const successMessage = `${saveAsDraft ? 'Draft saved' : 'Order placed'}${result?.orderNumber ? ` · ${result.orderNumber}` : ''}.`;
      resetForm();
      setNotice(successMessage);
      if (currentTab !== 'my') {
        setActiveTab('my');
        setTeamPath([]);
        setPage(0);
      } else if (page !== 0) {
        setPage(0);
      } else {
        await loadOrders();
      }
    } catch (requestError) {
      setFeedback({ type: 'error', text: requestError.message || 'Unable to create order.' });
    } finally {
      setSubmitting(false);
    }
  };

  const applyFilters = (event) => {
    event.preventDefault();
    if (!dateRange.fromDate || !dateRange.toDate || dateRange.toDate < dateRange.fromDate) {
      setError('Choose a valid order date range.');
      return;
    }
    setAppliedRange({ ...dateRange });
    setAppliedStatusFilter(statusFilter);
    setAppliedOrderNumber(orderNumberFilter.trim());
    setPage(0);
    setTeamPage(0);
  };

  const openTeamMember = (member) => {
    setTeamPath((path) => [...path, member]);
    setPage(0);
    setTeamPage(0);
  };

  const returnToTeamLevel = (depth) => {
    setTeamPath((path) => path.slice(0, depth));
    setPage(0);
    setTeamPage(0);
  };

  const exportOrders = async () => {
    setExportLoading(true);
    setError('');
    try {
      const blob = await orderService.exportTeamOrders({
        ...appliedRange,
        status: appliedStatusFilter,
        orderNumber: appliedOrderNumber.trim(),
        myOrdersOnly: currentTab === 'my',
        includeTeam: true,
        ...(currentTab === 'team' && currentTeamMember ? { memberId: currentTeamMember.id } : {}),
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'orders.csv';
      link.click();
      URL.revokeObjectURL(url);
    } catch (requestError) {
      setError(requestError.message || 'Unable to export orders.');
    } finally {
      setExportLoading(false);
    }
  };

  const isOrderCreator = (order) =>
    order.createdBy === currentUser?.id || order.createdBy === currentUser?.username;

  const handleStatusChange = async (orderId, newStatus) => {
    if (newStatus === 'CANCELLED') {
      setCancelModal({ orderId });
      setCancelReason('');
      return;
    }
    setStatusUpdating(orderId);
    setError('');
    try {
      await orderService.updateOrderStatus(orderId, { status: newStatus });
      setNotice('Order status updated.');
      await loadOrders();
    } catch (err) {
      setError(err.message || 'Unable to update order status.');
    } finally {
      setStatusUpdating(null);
    }
  };

  const handleCancelConfirm = async () => {
    if (!cancelReason.trim()) {
      setError('Cancellation reason is required.');
      return;
    }
    const { orderId } = cancelModal;
    setStatusUpdating(orderId);
    setCancelModal(null);
    try {
      await orderService.updateOrderStatus(orderId, {
        status: 'CANCELLED',
        cancellationReason: cancelReason.trim(),
      });
      setNotice('Order cancelled.');
      setCancelReason('');
      await loadOrders();
    } catch (err) {
      setError(err.message || 'Unable to cancel order.');
    } finally {
      setStatusUpdating(null);
    }
  };

  const canUpdatePayment = (order) => (
    isOrderCreator(order)
    && !PAYMENT_BLOCKED_STATUSES.includes(order.status)
    && Number(order.pendingAmount) > 0
  );

  const openPaymentModal = (order, targetStatus) => {
    setPaymentModal({
      order,
      targetStatus,
      amount: targetStatus === 'PAID' ? String(order.pendingAmount) : '',
      mode: '',
      reference: '',
      error: '',
    });
  };

  const updatePaymentModal = (changes) => {
    setPaymentModal((current) => (current ? { ...current, error: '', ...changes } : current));
  };

  const handlePaymentSubmit = async (event) => {
    event.preventDefault();
    if (!paymentModal || paymentSaving) return;
    const { order, targetStatus, amount, mode, reference } = paymentModal;
    const value = Number(amount);
    const pending = Number(order.pendingAmount);

    if (!Number.isFinite(value) || value <= 0) {
      updatePaymentModal({ error: 'Enter an amount greater than zero.' });
      return;
    }
    if (targetStatus === 'PARTIAL' && value >= pending) {
      updatePaymentModal({
        error: `A partial payment must be less than ${formatCurrency(pending)}. Choose PAID to record the full amount.`,
      });
      return;
    }
    if (!mode) {
      updatePaymentModal({ error: 'Select a payment mode.' });
      return;
    }

    setPaymentSaving(true);
    updatePaymentModal({});
    try {
      await orderService.recordPayment(order.id, {
        amount: value,
        paymentMode: mode,
        transactionReference: reference.trim() || undefined,
      });
      setPaymentModal(null);
      setNotice(`Payment of ${formatCurrency(value)} recorded for order ${order.orderNumber || ''}.`);
      await loadOrders();
    } catch (err) {
      updatePaymentModal({ error: err.message || 'Unable to record the payment.' });
    } finally {
      setPaymentSaving(false);
    }
  };

  const openViewOrder = async (orderId) => {
    setViewOrderLoading(true);
    setViewOrder(null);
    try {
      const data = await orderService.getOrderById(orderId);
      setViewOrder(data);
    } catch (err) {
      setError(err.message || 'Unable to load order details.');
    } finally {
      setViewOrderLoading(false);
    }
  };

  if (!canViewOrders) {
    return (
      <main className="flex-1 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-800">
          Order visibility is limited to your reporting team.
        </p>
      </main>
    );
  }

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
      <div className="mx-auto max-w-[1400px]">
        <PageHeader
          title="Orders"
          subtitle="Track and manage all orders across your team."
          actions={
            <div className="flex gap-2">
              <button type="button" onClick={() => { loadResources(); loadOrders(); loadTeamMembers(); }} disabled={loading || listLoading || teamLoading}
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-white/25 disabled:opacity-60">
                <RefreshCw className={`h-4 w-4 ${loading || listLoading ? 'animate-spin' : ''}`} /> Refresh
              </button>
              {canCreateOrders && !showOrderForm && (
                <button type="button" onClick={() => { setShowOrderForm(true); setFeedback(null); setNotice(''); }}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#0D9488] shadow-sm hover:bg-white/90">
                  <Plus className="h-4 w-4" /> New order
                </button>
              )}
            </div>
          }
        />

        {error && (
          <div role="alert" className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {resourceWarning && (
          <div role="status" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-medium text-amber-800">
            {resourceWarning}
          </div>
        )}
        {notice && (
          <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">
            {notice}
          </div>
        )}

        {showOrderForm && (
          <form onSubmit={handleCreateOrder} className="mb-5 sm:mb-7 space-y-4 sm:space-y-5 rounded-xl sm:rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 lg:p-7 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-lg font-extrabold text-slate-900">Create an order</h2>
              <button type="button" onClick={resetForm} className="rounded-lg px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100">
                Close
              </button>
            </div>

            {activeVisits.length > 0 && (
              <label className="block text-xs font-bold text-slate-700">
                Active visit (optional)
                <select value={selectedVisitId} onChange={(event) => handleVisitChange(event.target.value)} className={`${fieldClass} mt-1.5`}>
                  <option value="">Create without linking a visit</option>
                  {activeVisits.map((visit) => (
                    <option key={visit.visitId} value={visit.visitId}>
                      {visit.visitId} · {visit.outletVisits?.[0]?.outletName || visit.outletCodes?.[0] || 'Outlet'}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="block text-xs font-bold text-slate-700">
              Outlet *
              <select required value={selectedOutletId} disabled={loading || Boolean(selectedVisitId)}
                onChange={(event) => {
                  setSelectedOutletId(event.target.value);
                  setPricePreview(null);
                  setPreviewSignature('');
                }} className={`${fieldClass} mt-1.5`}>
                <option value="">
                  {loading
                    ? 'Loading outlets from your assigned beats...'
                    : outlets.length === 0
                      ? 'No active outlets found in your assigned beats'
                      : 'Select an outlet from your assigned beats'}
                </option>
                {outlets.map((outlet) => (
                  <option key={outlet.id} value={outlet.id}>
                    {[outlet.name, outlet.outletCode, outlet.city, outlet.beatId].filter(Boolean).join(' · ')}
                  </option>
                ))}
              </select>
              {matchedDistributor && (
                <p className="mt-1.5 text-xs font-semibold text-teal-700">
                  Distributor: {matchedDistributor.distributorName}
                </p>
              )}
            </label>

            <section>
              <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-800">Products</h3>
                  <p className="mt-0.5 text-xs text-slate-500">{basketItems.length} products selected</p>
                </div>
                <input type="search" value={productSearch} onChange={(event) => setProductSearch(event.target.value)}
                  placeholder="Search products or SKU" className={`${fieldClass} sm:max-w-xs`} />
              </div>
              {loading ? (
                <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">Loading active products...</p>
              ) : availableProducts.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                  {products.length === 0 ? 'No active products are available.' : 'No products match your search.'}
                </p>
              ) : (
                <div className="max-h-80 overflow-y-auto rounded-xl border border-slate-200">
                  {availableProducts.map((product) => {
                    const quantity = quantities[product.skuCode] || 0;
                    return (
                      <div key={product.skuCode} className="flex items-center justify-between gap-3 border-b border-slate-100 px-3 py-3 last:border-b-0 sm:px-4">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-800">{product.name}</p>
                          <p className="mt-0.5 text-xs text-slate-500">{product.skuCode} · {product.packSize || product.unit || 'Unit'}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <button type="button" onClick={() => setQuantity(product.skuCode, quantity - 1)}
                            disabled={quantity === 0} aria-label={`Decrease ${product.name} quantity`}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 disabled:opacity-40">
                            {quantity <= 1 ? <Trash2 className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
                          </button>
                          <span className="w-7 text-center text-sm font-bold text-slate-800">{quantity}</span>
                          <button type="button" onClick={() => setQuantity(product.skuCode, quantity + 1)}
                            aria-label={`Increase ${product.name} quantity`}
                            className="rounded-lg bg-teal-50 p-1.5 text-teal-700 hover:bg-teal-100">
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="text-xs font-bold text-slate-700">
                Amount paid (optional)
                <input type="number" min="0" step="0.01" value={paidAmount} onChange={(event) => setPaidAmount(event.target.value)}
                  placeholder="0.00" className={`${fieldClass} mt-1.5`} />
              </label>
              <label className="text-xs font-bold text-slate-700">
                Payment mode
                <select value={paymentMode} onChange={(event) => setPaymentMode(event.target.value)} className={`${fieldClass} mt-1.5`}>
                  <option value="">Select if payment collected</option>
                  {paymentModes.map((mode) => <option key={mode} value={mode}>{mode.replaceAll('_', ' ')}</option>)}
                </select>
              </label>
              <label className="text-xs font-bold text-slate-700">
                Payment reference
                <input maxLength={100} value={paymentReference} onChange={(event) => setPaymentReference(event.target.value)}
                  placeholder="Optional transaction reference" className={`${fieldClass} mt-1.5`} />
              </label>
              <label className="text-xs font-bold text-slate-700">
                Delivery address
                <input maxLength={500} value={deliveryAddress} onChange={(event) => setDeliveryAddress(event.target.value)}
                  placeholder="Optional delivery address" className={`${fieldClass} mt-1.5`} />
              </label>
              <label className="text-xs font-bold text-slate-700">
                Expected delivery date
                <input type="date" value={expectedDeliveryDate} onChange={(event) => setExpectedDeliveryDate(event.target.value)}
                  className={`${fieldClass} mt-1.5`} />
              </label>
              <label className="text-xs font-bold text-slate-700 sm:col-span-2 lg:col-span-1">
                Order remarks
                <input maxLength={500} value={remarks} onChange={(event) => setRemarks(event.target.value)}
                  placeholder="Optional order notes" className={`${fieldClass} mt-1.5`} />
              </label>
            </div>

            <label className="flex items-start gap-2 text-xs font-medium text-slate-600">
              <input type="checkbox" checked={saveAsDraft} onChange={(event) => setSaveAsDraft(event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#0D9488]" />
              Save as draft instead of submitting the order.
            </label>

            {pricePreview && previewIsCurrent && (
              <div className="rounded-xl border border-teal-100 bg-teal-50/60 p-4">
                <div className="mb-3 overflow-x-auto scrollbar-thin">
                  <table className="w-full min-w-[560px] text-left text-xs">
                    <thead className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="py-2 pr-3">Product</th>
                        <th className="px-3 py-2 text-right">Qty</th>
                        <th className="px-3 py-2 text-right">Selling price</th>
                        <th className="px-3 py-2 text-right">Discount</th>
                        <th className="py-2 pl-3 text-right">Line total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-teal-100">
                      {pricePreview.items.map((item) => (
                        <tr key={item.skuCode}>
                          <td className="py-2 pr-3 font-semibold text-slate-700">{item.productName || item.skuCode}</td>
                          <td className="px-3 py-2 text-right text-slate-600">{item.quantity}</td>
                          <td className="px-3 py-2 text-right text-slate-600">{formatCurrency(item.sellingPrice)}</td>
                          <td className="px-3 py-2 text-right text-slate-600">{formatCurrency(item.discount)}</td>
                          <td className="py-2 pl-3 text-right font-bold text-slate-800">{formatCurrency(item.totalAmount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="grid gap-2 text-xs text-slate-600 sm:grid-cols-3">
                  <p>Subtotal <strong className="float-right text-slate-800">{formatCurrency(pricePreview.subtotal)}</strong></p>
                  <p>Discount <strong className="float-right text-slate-800">{formatCurrency(pricePreview.totalDiscount)}</strong></p>
                  <p>Scheme discount <strong className="float-right text-slate-800">{formatCurrency(pricePreview.totalSchemeDiscount)}</strong></p>
                </div>
                <p className="mt-3 border-t border-teal-100 pt-3 text-base font-extrabold text-slate-900">
                  Grand total <span className="float-right text-[#0D9488]">{formatCurrency(pricePreview.grandTotal)}</span>
                </p>
                {Array.isArray(pricePreview.warnings) && pricePreview.warnings.length > 0 && (
                  <ul className="mt-3 list-inside list-disc space-y-1 text-xs font-medium text-amber-800">
                    {pricePreview.warnings.map((warning, index) => <li key={`${index}-${warning}`}>{warning}</li>)}
                  </ul>
                )}
              </div>
            )}

            {feedback && (
              <div role="alert" className={`rounded-xl border p-3 text-sm font-semibold ${
                feedback.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-rose-200 bg-rose-50 text-rose-700'
              }`}>
                {feedback.text}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
              <button type="button" onClick={handlePreview} disabled={previewLoading || submitting || loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                {previewLoading && <LoaderCircle className="h-4 w-4 animate-spin" />}
                {previewLoading ? 'Calculating...' : 'Review prices'}
              </button>
              <button type="submit" disabled={!previewIsCurrent || submitting || previewLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-50">
                {submitting && <LoaderCircle className="h-4 w-4 animate-spin" />}
                {submitting ? 'Saving order...' : saveAsDraft ? 'Save draft' : 'Place order'}
              </button>
            </div>
          </form>
        )}

        {!isAdmin && (
          <div className="mb-5 flex gap-1 rounded-xl bg-slate-100 p-1 w-fit">
            {!teamOnlyViewer && (
              <button type="button" onClick={() => { setActiveTab('my'); setTeamPath([]); setPage(0); }}
                className={`rounded-lg px-4 py-2 text-sm font-bold transition-all ${
                  currentTab === 'my' ? 'bg-white text-[#0D9488] shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}>
                My Orders
              </button>
            )}
            {(hasTeam || teamOnlyViewer) && (
              <button type="button" onClick={() => { setActiveTab('team'); setTeamPath([]); setPage(0); setTeamPage(0); }}
                className={`rounded-lg px-4 py-2 text-sm font-bold transition-all ${
                  currentTab === 'team' ? 'bg-white text-[#0D9488] shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}>
                Team Orders
              </button>
            )}
          </div>
        )}

        {!isAdmin && currentTab === 'team' && (
          <section className="mb-4 rounded-xl sm:rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm">
            <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <nav aria-label="Team breadcrumb" className="flex min-w-0 flex-wrap items-center gap-1 text-sm">
                <button type="button" onClick={() => returnToTeamLevel(0)}
                  className="font-bold text-[#0D9488] hover:underline">Team</button>
                {teamPath.map((member, index) => (
                  <span key={member.id} className="inline-flex items-center gap-1">
                    <ChevronRight className="h-4 w-4 text-slate-300" />
                    <button type="button" onClick={() => returnToTeamLevel(index + 1)}
                      className={`max-w-[180px] truncate font-semibold ${
                        index === teamPath.length - 1 ? 'text-slate-800' : 'text-[#0D9488] hover:underline'
                      }`}>
                      {member.fullName || member.userName}
                    </button>
                  </span>
                ))}
              </nav>
            </div>
            {teamLoading ? (
              <p className="py-6 text-center text-sm font-medium text-slate-500">Loading...</p>
            ) : teamMembers.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
                No direct reports at this level.
              </p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {teamMembers.map((member) => (
                  <button type="button" key={member.id} onClick={() => openTeamMember(member)}
                    className="group rounded-xl border border-slate-200 p-3 text-left transition-all hover:border-teal-300 hover:shadow-sm">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-800">{member.fullName || member.userName}</p>
                        <p className="text-[11px] font-medium text-slate-400">{displayStatus(member.role)}</p>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-teal-500 transition-colors" />
                    </div>
                    <div className="flex items-center gap-3 border-t border-slate-100 pt-2.5 text-[11px]">
                      <span className="text-slate-400">Orders <strong className="text-slate-700">{member.totals?.totalOrders ?? 0}</strong></span>
                      <span className="text-slate-400">Value <strong className="text-slate-700">{formatCurrency(member.totals?.orderValue)}</strong></span>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {teamPageInfo.totalPages > 1 && (
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>{teamPageInfo.totalElements} members</span>
                <div className="flex gap-2">
                  <button type="button" disabled={teamPage === 0 || teamLoading}
                    onClick={() => setTeamPage((value) => Math.max(0, value - 1))}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 font-bold disabled:opacity-40">Previous</button>
                  <button type="button" disabled={teamPage + 1 >= teamPageInfo.totalPages || teamLoading}
                    onClick={() => setTeamPage((value) => value + 1)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 font-bold disabled:opacity-40">Next</button>
                </div>
              </div>
            )}
          </section>
        )}

        <div className="mb-4 rounded-xl sm:rounded-2xl border border-slate-200 bg-white shadow-sm">
          <button type="button" onClick={() => setFiltersOpen((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-3 sm:px-5 cursor-pointer transition-colors hover:bg-slate-50/70">
            <span className="text-sm font-bold text-slate-700">Filters</span>
            <div className={`flex h-7 w-7 items-center justify-center rounded-lg transition-all duration-300 ${filtersOpen ? 'bg-[#0D9488] text-white rotate-180' : 'bg-slate-100 text-slate-400'}`}>
              <ChevronDown className="h-4 w-4" />
            </div>
          </button>
          <div className={`overflow-hidden transition-all duration-300 ease-in-out ${filtersOpen ? 'max-h-[300px]' : 'max-h-0'}`}>
          <form onSubmit={applyFilters} className="px-3 pb-3 sm:px-4 sm:pb-4 pt-0">
          <div className="flex flex-wrap items-end gap-2 sm:gap-3">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              From
              <input type="date" required value={dateRange.fromDate}
                onChange={(event) => setDateRange((range) => ({ ...range, fromDate: event.target.value }))}
                className={`${fieldClass} mt-1 !py-2`} />
            </label>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              To
              <input type="date" required value={dateRange.toDate}
                onChange={(event) => setDateRange((range) => ({ ...range, toDate: event.target.value }))}
                className={`${fieldClass} mt-1 !py-2`} />
            </label>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Status
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}
                className={`${fieldClass} mt-1 !py-2`}>
                <option value="">All</option>
                {orderStatuses.map((status) => <option key={status} value={status}>{displayStatus(status)}</option>)}
              </select>
            </label>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider min-w-[160px]">
              Order No.
              <input type="search" value={orderNumberFilter} onChange={(event) => setOrderNumberFilter(event.target.value)}
                placeholder="Search..." className={`${fieldClass} mt-1 !py-2`} />
            </label>
            {!isAdmin && currentTab === 'team' && teamMembers.length > 0 && (
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider min-w-[160px]">
                Member
                <select value="" onChange={(event) => {
                  const member = teamMembers.find((item) => item.id === event.target.value);
                  if (member) openTeamMember(member);
                }} className={`${fieldClass} mt-1 !py-2`}>
                  <option value="">All members</option>
                  {teamMembers.map((member) => (
                    <option key={member.id} value={member.id}>{member.fullName || member.userName}</option>
                  ))}
                </select>
              </label>
            )}
            <div className="flex gap-2 ml-auto">
              <button type="submit" className="rounded-xl bg-[#0D9488] px-4 py-2 text-sm font-bold text-white hover:bg-[#0F766E] transition-colors">
                Apply
              </button>
              <button type="button" onClick={exportOrders} disabled={exportLoading || listLoading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors">
                {exportLoading ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                CSV
              </button>
            </div>
          </div>
        </form>
          </div>
        </div>

        <div className="mb-5 grid grid-cols-3 gap-2 sm:gap-3">
          {[
            { label: 'Total Orders', value: orderTotals.totalOrders ?? 0, accent: 'from-[#0D9488] to-[#0F766E]' },
            { label: 'Order Value', value: formatCurrency(orderTotals.orderValue), accent: 'from-indigo-500 to-indigo-600' },
            { label: 'Pending', value: formatCurrency(orderTotals.pendingAmount), accent: 'from-amber-500 to-amber-600' },
          ].map((card) => (
            <div key={card.label} className="relative overflow-hidden rounded-xl sm:rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 shadow-sm">
              <div className={`absolute top-0 left-0 h-1 w-full bg-gradient-to-r ${card.accent}`} />
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400">{card.label}</p>
              <p className="mt-1.5 sm:mt-2 text-lg sm:text-2xl font-extrabold text-slate-900">{card.value}</p>
            </div>
          ))}
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
            <h2 className="text-sm font-bold text-slate-700">
              Orders{!listLoading && `: ${pageInfo.totalElements}`}
            </h2>
            {pageInfo.totalPages > 0 && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-500">
                {pageInfo.page + 1} / {pageInfo.totalPages}
              </span>
            )}
          </div>
          {listLoading ? (
            <div role="status" className="p-10 text-center text-sm font-semibold text-slate-500">
              <LoaderCircle className="mx-auto mb-2 h-5 w-5 animate-spin text-teal-600" />
              Loading...
            </div>
          ) : orders.length === 0 ? (
            <div className="p-10 text-center">
              <ShoppingCart className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              <p className="text-sm font-bold text-slate-700">No orders</p>
              <p className="mt-1 text-xs text-slate-500">Try a different date range or filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[1200px] text-left text-sm">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Order No</th>
                    <th className="px-4 py-3">Placed By</th>
                    <th className="px-4 py-3">Reporting To</th>
                    <th className="px-4 py-3">Outlet</th>
                    <th className="px-4 py-3">Distributor</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((order) => (
                    <tr key={order.id || order.orderNumber} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3 font-bold text-slate-800">{order.orderNumber || '—'}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-700">{order.createdByName || order.createdBy || '—'}</p>
                        <p className="text-xs text-slate-400">{displayStatus(order.createdByRole)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-700">{order.reportingToName || '—'}</p>
                        <p className="text-xs text-slate-400">{order.reportingToRole ? displayStatus(order.reportingToRole) : ''}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-700">{order.outletName || '—'}</p>
                        <p className="text-xs text-slate-400">{resolveOrderOutletCode(order)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-700">{order.distributorName || '—'}</p>
                        <p className="text-xs text-slate-400">{order.distributorId || ''}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDate(order.orderDate)}</td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-800">{formatCurrency(order.grandTotal)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${ORDER_STATUS_COLORS[order.status] || 'bg-slate-100 text-slate-600'}`}>
                          {displayStatus(order.status)}
                        </span>
                        {isOrderCreator(order) && (ALLOWED_TRANSITIONS[order.status] || []).length > 0 && (
                          <select
                            value=""
                            disabled={statusUpdating === order.id}
                            onChange={(e) => e.target.value && handleStatusChange(order.id, e.target.value)}
                            className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600 outline-none focus:border-teal-500 cursor-pointer"
                          >
                            <option value="">Change status</option>
                            {(ALLOWED_TRANSITIONS[order.status] || []).map((s) => (
                              <option key={s} value={s}>{displayStatus(s)}</option>
                            ))}
                          </select>
                        )}
                        {statusUpdating === order.id && (
                          <span className="mt-1 block text-[10px] text-teal-600 font-semibold">Updating...</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${PAYMENT_STATUS_COLORS[order.paymentStatus] || 'bg-slate-100 text-slate-600'}`}>
                          {displayStatus(order.paymentStatus)}
                        </span>
                        {Number(order.pendingAmount) > 0 && (
                          <p className="mt-1 whitespace-nowrap text-[11px] text-slate-500">Due {formatCurrency(order.pendingAmount)}</p>
                        )}
                        {canUpdatePayment(order) && (
                          <select
                            value=""
                            aria-label={`Update payment for order ${order.orderNumber || ''}`}
                            onChange={(e) => e.target.value && openPaymentModal(order, e.target.value)}
                            className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600 outline-none focus:border-teal-500 cursor-pointer"
                          >
                            <option value="">Update payment</option>
                            <option value="PARTIAL">PARTIAL</option>
                            <option value="PAID">PAID</option>
                          </select>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button type="button" onClick={() => openViewOrder(order.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-teal-200 hover:bg-teal-50 hover:text-teal-800">
                          <Eye className="h-3.5 w-3.5" /> View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {pageInfo.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2.5 text-xs">
              <span className="text-slate-400">{pageInfo.totalElements} orders</span>
              <div className="flex items-center gap-1.5">
                <button type="button" disabled={page === 0 || listLoading}
                  onClick={() => setPage((value) => Math.max(0, value - 1))}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-30 transition-colors">Prev</button>
                <span className="px-2 text-[11px] font-bold text-slate-500">{pageInfo.page + 1}/{pageInfo.totalPages}</span>
                <button type="button" disabled={page + 1 >= pageInfo.totalPages || listLoading}
                  onClick={() => setPage((value) => value + 1)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-30 transition-colors">Next</button>
              </div>
            </div>
          )}
        </section>
      </div>

      {cancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Cancel Order</h3>
            <p className="mt-1 text-sm text-slate-500">Please provide a reason for cancellation.</p>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Cancellation reason..."
              maxLength={500}
              rows={3}
              className={`${fieldClass} mt-3`}
              autoFocus
            />
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setCancelModal(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50">
                Back
              </button>
              <button type="button" onClick={handleCancelConfirm}
                disabled={!cancelReason.trim() || statusUpdating}
                className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-bold text-white hover:bg-rose-600 disabled:opacity-50">
                Cancel Order
              </button>
            </div>
          </div>
        </div>
      )}

      {paymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handlePaymentSubmit} role="dialog" aria-modal="true" aria-labelledby="payment-modal-title"
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h3 id="payment-modal-title" className="text-lg font-bold text-slate-900">
              {paymentModal.targetStatus === 'PAID' ? 'Mark as paid' : 'Record partial payment'}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Order {paymentModal.order.orderNumber || '—'} · Due {formatCurrency(paymentModal.order.pendingAmount)}
            </p>

            <label className="mt-4 block text-xs font-bold text-slate-700">
              Amount received (₹) *
              <input type="number" min="0.01" step="0.01" required
                value={paymentModal.amount}
                readOnly={paymentModal.targetStatus === 'PAID'}
                disabled={paymentSaving}
                onChange={(e) => updatePaymentModal({ amount: e.target.value })}
                className={`${fieldClass} mt-1.5 read-only:bg-slate-50`} />
            </label>
            <label className="mt-3 block text-xs font-bold text-slate-700">
              Payment mode *
              <select required value={paymentModal.mode} disabled={paymentSaving}
                onChange={(e) => updatePaymentModal({ mode: e.target.value })}
                className={`${fieldClass} mt-1.5`}>
                <option value="">Select mode</option>
                {paymentModes.map((mode) => <option key={mode} value={mode}>{displayStatus(mode)}</option>)}
              </select>
            </label>
            <label className="mt-3 block text-xs font-bold text-slate-700">
              Transaction reference (optional)
              <input type="text" maxLength={100} value={paymentModal.reference} disabled={paymentSaving}
                onChange={(e) => updatePaymentModal({ reference: e.target.value })}
                className={`${fieldClass} mt-1.5`} />
            </label>

            {paymentModal.error && (
              <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-700">
                {paymentModal.error}
              </p>
            )}
            <p className="mt-3 text-xs text-slate-500">A recorded payment cannot be edited or removed here.</p>

            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setPaymentModal(null)} disabled={paymentSaving}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50">
                Back
              </button>
              <button type="submit" disabled={paymentSaving}
                className="rounded-xl bg-[#0D9488] px-4 py-2 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50">
                {paymentSaving ? 'Saving...' : 'Save payment'}
              </button>
            </div>
          </form>
        </div>
      )}

      {(viewOrder || viewOrderLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => !viewOrderLoading && setViewOrder(null)}>
          <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            {viewOrderLoading ? (
              <div className="p-10 text-center">
                <LoaderCircle className="mx-auto mb-2 h-6 w-6 animate-spin text-teal-600" />
                <p className="text-sm font-semibold text-slate-500">Loading order details...</p>
              </div>
            ) : viewOrder && (
              <>
                <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-100 bg-white px-5 py-4 rounded-t-2xl">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Order #{viewOrder.orderNumber || '—'}</h3>
                    <span className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${ORDER_STATUS_COLORS[viewOrder.status] || 'bg-slate-100 text-slate-600'}`}>
                      {displayStatus(viewOrder.status)}
                    </span>
                  </div>
                  <button type="button" onClick={() => setViewOrder(null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="p-5 space-y-5">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {[
                      { label: 'Order Date', value: formatDate(viewOrder.orderDate) },
                      { label: 'Outlet', value: viewOrder.outletName || viewOrder.outletCode || '—' },
                      { label: 'Distributor', value: viewOrder.distributorName || '—' },
                      { label: 'Beat', value: viewOrder.beatId || '—' },
                      { label: 'Created At', value: formatDate(viewOrder.createdAt) },
                      { label: 'Updated At', value: formatDate(viewOrder.updatedAt) },
                    ].map((item) => (
                      <div key={item.label}>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{item.label}</p>
                        <p className="mt-0.5 text-sm font-semibold text-slate-800">{item.value}</p>
                      </div>
                    ))}
                  </div>

                  {Array.isArray(viewOrder.items) && viewOrder.items.length > 0 && (
                    <div>
                      <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Items ({viewOrder.items.length})</h4>
                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                            <tr>
                              <th className="px-3 py-2">Product</th>
                              <th className="px-3 py-2">SKU</th>
                              <th className="px-3 py-2 text-right">Qty</th>
                              <th className="px-3 py-2 text-right">MRP</th>
                              <th className="px-3 py-2 text-right">Price</th>
                              <th className="px-3 py-2 text-right">Discount</th>
                              <th className="px-3 py-2 text-right">Tax</th>
                              <th className="px-3 py-2 text-right">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {viewOrder.items.map((item, idx) => (
                              <tr key={idx} className="hover:bg-slate-50/50">
                                <td className="px-3 py-2 font-semibold text-slate-800">{item.productName || '—'}</td>
                                <td className="px-3 py-2 text-slate-500">{item.skuCode || '—'}</td>
                                <td className="px-3 py-2 text-right font-semibold">{item.quantity} {item.unit || ''}</td>
                                <td className="px-3 py-2 text-right text-slate-500">{formatCurrency(item.mrp)}</td>
                                <td className="px-3 py-2 text-right">{formatCurrency(item.sellingPrice)}</td>
                                <td className="px-3 py-2 text-right text-rose-600">{formatCurrency(item.discount)}</td>
                                <td className="px-3 py-2 text-right text-slate-500">{formatCurrency(item.taxAmount)}</td>
                                <td className="px-3 py-2 text-right font-bold text-slate-900">{formatCurrency(item.totalAmount)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 rounded-xl bg-slate-50 p-4">
                    {[
                      { label: 'Subtotal', value: formatCurrency(viewOrder.subtotal) },
                      { label: 'Discount', value: formatCurrency(viewOrder.totalDiscount), color: 'text-rose-600' },
                      { label: 'Tax', value: formatCurrency(viewOrder.totalTax) },
                      { label: 'Grand Total', value: formatCurrency(viewOrder.grandTotal), color: 'text-teal-700', bold: true },
                    ].map((item) => (
                      <div key={item.label} className="text-center">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{item.label}</p>
                        <p className={`mt-0.5 text-sm ${item.bold ? 'font-extrabold' : 'font-semibold'} ${item.color || 'text-slate-800'}`}>{item.value}</p>
                      </div>
                    ))}
                  </div>

                  {viewOrder.payment && (
                    <div>
                      <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Payment</h4>
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 p-2.5">
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${PAYMENT_STATUS_COLORS[viewOrder.payment.paymentStatus] || 'bg-slate-100 text-slate-600'}`}>
                          {displayStatus(viewOrder.payment.paymentStatus)}
                        </span>
                        {[
                          { label: 'Paid', value: formatCurrency(viewOrder.payment.paidAmount) },
                          { label: 'Mode', value: viewOrder.payment.paymentMode ? displayStatus(viewOrder.payment.paymentMode) : '—' },
                          { label: 'Reference', value: viewOrder.payment.transactionReference || '—' },
                          { label: 'Fully paid on', value: formatDate(viewOrder.payment.finalPaymentDate) },
                        ].map((item) => (
                          <div key={item.label} className="min-w-0 text-xs">
                            <p className="text-slate-400">{item.label}</p>
                            <p className="break-words font-semibold text-slate-800">{item.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {viewOrder.delivery && (
                    <div>
                      <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Delivery</h4>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {[
                          { label: 'Status', value: displayStatus(viewOrder.status) },
                          { label: 'Expected', value: formatDate(viewOrder.delivery.expectedDeliveryDate) },
                          { label: 'Address', value: viewOrder.delivery.deliveryAddress || '—' },
                        ].map((item) => (
                          <div key={item.label}>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{item.label}</p>
                            <p className="mt-0.5 text-sm font-semibold text-slate-800">{item.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {viewOrder.remarks && (
                    <div>
                      <h4 className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">Remarks</h4>
                      <p className="text-sm text-slate-700">{viewOrder.remarks}</p>
                    </div>
                  )}

                  {viewOrder.cancellationReason && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-3">
                      <h4 className="mb-1 text-xs font-bold uppercase tracking-wider text-rose-500">Cancellation Reason</h4>
                      <p className="text-sm text-rose-700">{viewOrder.cancellationReason}</p>
                      {viewOrder.cancelledAt && <p className="mt-1 text-xs text-rose-400">Cancelled on: {formatDate(viewOrder.cancelledAt)}</p>}
                    </div>
                  )}

                  {Array.isArray(viewOrder.statusHistory) && viewOrder.statusHistory.length > 0 && (
                    <div>
                      <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Status History</h4>
                      <div className="space-y-2">
                        {viewOrder.statusHistory.map((entry, idx) => (
                          <div key={idx} className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 p-2.5">
                            <span className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${ORDER_STATUS_COLORS[entry.toStatus] || 'bg-slate-100 text-slate-600'}`}>
                              {displayStatus(entry.toStatus)}
                            </span>
                            <div className="min-w-0 text-right text-xs">
                              <p className="text-slate-600">{formatDate(entry.updatedAt)}</p>
                              {entry.updatedBy && <p className="text-slate-400">by {entry.updatedBy}</p>}
                              {entry.remarks && <p className="mt-0.5 break-words text-slate-500">{entry.remarks}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {viewOrder.pendingAmount > 0 && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-center">
                      <p className="text-xs font-bold uppercase tracking-wider text-amber-500">Pending Amount</p>
                      <p className="mt-0.5 text-lg font-extrabold text-amber-700">{formatCurrency(viewOrder.pendingAmount)}</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
