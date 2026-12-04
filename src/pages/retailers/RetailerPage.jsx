import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import RetailerFilterBar from '../../components/retailers/RetailerFilterBar';
import RetailerTable from '../../components/retailers/RetailerTable';
import RetailerModal from '../../components/retailers/RetailerModal';
import RetailerViewModal from '../../components/retailers/RetailerViewModal';
import RetailerDeleteConfirmModal from '../../components/retailers/RetailerDeleteConfirmModal';
import { retailerService } from '../../services/retailerService';
import { PlusSquare } from 'lucide-react';

export default function RetailerPage() {
  const [retailers, setRetailers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchMode, setSearchMode] = useState('ID');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedRetailer, setSelectedRetailer] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Targeted backend search by mode: ID | PHONE | CITY | STATE | SHOP | USERNAME | EMAIL | TERRITORY
  const handleFindRetailer = async (mode = searchMode, term = searchTerm) => {
    setLoading(true);
    try {
      const q = term.trim();
      let data;

      if (!q) {
        // GET /api/retailers/all
        data = await retailerService.getAllRetailers();
      } else if (mode === 'ID') {
        // GET /api/retailers/rtId/{retailerId}
        try {
          const result = await retailerService.getRetailerByRetailerId(q);
          data = result ? [result] : [];
        } catch {
          data = await retailerService.getAllRetailers();
        }
      } else if (mode === 'PHONE') {
        // GET /api/retailers/phn/{phoneNumber}
        try {
          const result = await retailerService.getRetailerByPhoneNumber(q);
          data = result ? [result] : [];
        } catch {
          data = await retailerService.getAllRetailers();
        }
      } else if (mode === 'EMAIL') {
        // GET /api/retailers/email/{email}
        try {
          const result = await retailerService.getRetailerByEmail(q);
          data = result ? [result] : [];
        } catch {
          data = await retailerService.getAllRetailers();
        }
      } else if (mode === 'CITY') {
        // GET /api/retailers/city/{city}
        try {
          const result = await retailerService.getRetailerByCity(q);
          const resData = Array.isArray(result) ? result : [];
          data = resData.length > 0 ? resData : await retailerService.getAllRetailers();
        } catch {
          data = await retailerService.getAllRetailers();
        }
      } else if (mode === 'STATE') {
        // GET /api/retailers/state/{state}
        try {
          const result = await retailerService.getRetailerByState(q);
          const resData = Array.isArray(result) ? result : [];
          data = resData.length > 0 ? resData : await retailerService.getAllRetailers();
        } catch {
          data = await retailerService.getAllRetailers();
        }
      } else if (mode === 'SHOP') {
        // GET /api/retailers/shop/{shopName}
        try {
          const result = await retailerService.getRetailerByShopName(q);
          const resData = Array.isArray(result) ? result : [];
          data = resData.length > 0 ? resData : await retailerService.getAllRetailers();
        } catch {
          data = await retailerService.getAllRetailers();
        }
      } else if (mode === 'USERNAME') {
        // GET /api/retailers/user/{userName}
        try {
          const result = await retailerService.getRetailerByUserName(q);
          const resData = Array.isArray(result) ? result : [];
          data = resData.length > 0 ? resData : await retailerService.getAllRetailers();
        } catch {
          data = await retailerService.getAllRetailers();
        }
      } else if (mode === 'TERRITORY') {
        // GET /api/retailers/territory/{territoryId}
        try {
          const result = await retailerService.getRetailerByTerritory(q);
          const resData = Array.isArray(result) ? result : [];
          data = resData.length > 0 ? resData : await retailerService.getAllRetailers();
        } catch {
          data = await retailerService.getAllRetailers();
        }
      } else {
        data = await retailerService.getAllRetailers();
      }

      setRetailers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch retailer records:', error);
      try {
        const allData = await retailerService.getAllRetailers();
        setRetailers(Array.isArray(allData) ? allData : []);
      } catch {
        toast.error(error.message || 'Unable to connect to retailer backend service.');
        setRetailers([]);
      }
    } finally {
      setLoading(false);
    }
  };

  // Initial load of all retailers
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    handleFindRetailer('ID', '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced backend search as the user types
  useEffect(() => {
    if (!searchTerm.trim()) return;
    const timer = setTimeout(() => {
      handleFindRetailer(searchMode, searchTerm);
    }, 450);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, searchMode]);

  // Client side status filter on top of the fetched records
  const filteredRetailers = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();

    return retailers.filter((retailer) => {
      const matchesStatus = !statusFilter || retailer.retailerStatus === statusFilter;

      // Only filter by search query if a query exists
      if (!query) return matchesStatus;

      const values = {
        id: (retailer.retailerId || '').toLowerCase(),
        phone: String(retailer.phoneNumber || '').toLowerCase(),
        city: (retailer.city || '').toLowerCase(),
        state: (retailer.state || '').toLowerCase(),
        shop: (retailer.shopName || retailer.retailerName || '').toLowerCase(),
        userName: (retailer.userName || '').toLowerCase(),
        email: (retailer.email || '').toLowerCase(),
        territory: (retailer.territoryId || '').toLowerCase(),
        address: (retailer.address || '').toLowerCase(),
        pan: (retailer.panNumber || '').toLowerCase(),
      };

      if (searchMode === 'ID') return matchesStatus && (values.id.includes(query) || values.pan.includes(query));
      if (searchMode === 'PHONE') return matchesStatus && values.phone.includes(query);
      if (searchMode === 'CITY') return matchesStatus && (values.city.includes(query) || values.address.includes(query));
      if (searchMode === 'STATE') return matchesStatus && (values.state.includes(query) || values.address.includes(query));
      if (searchMode === 'SHOP') return matchesStatus && values.shop.includes(query);
      if (searchMode === 'USERNAME') return matchesStatus && values.userName.includes(query);
      if (searchMode === 'EMAIL') return matchesStatus && values.email.includes(query);
      if (searchMode === 'TERRITORY') return matchesStatus && values.territory.includes(query);

      return matchesStatus && [values.id, values.phone, values.city, values.state, values.shop, values.userName, values.email, values.territory, values.address, values.pan].some((value) => value.includes(query));
    });
  }, [retailers, searchTerm, searchMode, statusFilter]);

  const handleCreate = () => {
    setSelectedRetailer(null);
    setIsModalOpen(true);
  };

  const handleEdit = (retailer) => {
    setSelectedRetailer(retailer);
    setIsModalOpen(true);
  };

  const handleView = (retailer) => {
    setSelectedRetailer(retailer);
    setIsViewModalOpen(true);
  };

  const handleDelete = (retailer) => {
    setSelectedRetailer(retailer);
    setIsDeleteModalOpen(true);
  };

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      if (selectedRetailer) {
        await retailerService.updateRetailer(selectedRetailer.retailerId || selectedRetailer.id, payload);
        toast.success('Retailer updated successfully!');
      } else {
        await retailerService.createRetailer(payload);
        toast.success('Retailer created successfully!');
      }
      setIsModalOpen(false);
      setSelectedRetailer(null);
      await handleFindRetailer('ID', '');
    } catch (error) {
      console.error('Failed to save retailer:', error);
      toast.error(error.message || 'Failed to save retailer.');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!selectedRetailer) return;
    setSubmitting(true);
    try {
      await retailerService.deleteRetailer(selectedRetailer.retailerId || selectedRetailer.id);
      toast.success('Retailer deleted successfully!');
      setIsDeleteModalOpen(false);
      setSelectedRetailer(null);
      await handleFindRetailer('ID', '');
    } catch (error) {
      console.error('Failed to delete retailer:', error);
      toast.error(error.message || 'Unable to delete retailer.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 min-h-0">
      <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin max-w-[1400px] w-full mx-auto">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-1 sm:mb-2">
          <span>Admin</span>
          <span>&gt;</span>
          <span className="text-slate-700">Retailers</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">Retailer Directory</h1>
            <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">View and manage retailers from the connected backend service.</p>
          </div>
          <button
            type="button"
            onClick={handleCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2 text-xs font-bold text-white shadow-md transition hover:bg-[#0F766E]"
          >
            <PlusSquare className="h-4 w-4" />
            Add Retailer
          </button>
        </div>

        <RetailerFilterBar
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          searchMode={searchMode}
          setSearchMode={setSearchMode}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          showingCount={filteredRetailers.length}
          totalCount={retailers.length}
        />

        <RetailerTable
          retailers={filteredRetailers}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
          loading={loading}
        />
      </main>

      <RetailerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        retailer={selectedRetailer}
        loading={submitting}
      />

      <RetailerViewModal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)} retailer={selectedRetailer} />

      <RetailerDeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        retailer={selectedRetailer}
        loading={submitting}
      />
    </div>
  );
}