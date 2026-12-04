import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import PromoterFilterBar from '../../components/promoters/PromoterFilterBar';
import PromoterTable from '../../components/promoters/PromoterTable';
import PromoterModal from '../../components/promoters/PromoterModal';
import PromoterViewModal from '../../components/promoters/PromoterViewModal';
import PromoterDeleteConfirmModal from '../../components/promoters/PromoterDeleteConfirmModal';
import { promoterService } from '../../services/promoterService';
import { PlusSquare } from 'lucide-react';

export default function PromoterPage() {
  const [promoters, setPromoters] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchMode, setSearchMode] = useState('ID');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedPromoter, setSelectedPromoter] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchPromoters = async () => {
    setLoading(true);

    try {
      const data = await promoterService.getAllPromoters();
      setPromoters(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch promoters:', error);
      toast.error(error.message || 'Unable to load promoters from backend.');
      setPromoters([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPromoters();
  }, []);

  const filteredPromoters = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();

    return promoters.filter((promoter) => {
      const matchesStatus = !statusFilter || promoter.status === statusFilter;

      if (!query) return matchesStatus;

      const values = {
        id: (promoter.promoterId || '').toLowerCase(),
        name: (promoter.promoterName || '').toLowerCase(),
        phone: String(promoter.phoneNumber || '').toLowerCase(),
        email: (promoter.email || '').toLowerCase(),
      };

      if (searchMode === 'ID') return matchesStatus && values.id.includes(query);
      if (searchMode === 'NAME') return matchesStatus && values.name.includes(query);
      if (searchMode === 'PHONE') return matchesStatus && values.phone.includes(query);
      if (searchMode === 'EMAIL') return matchesStatus && values.email.includes(query);

      return matchesStatus && [values.id, values.name, values.phone, values.email].some((value) => value.includes(query));
    });
  }, [promoters, searchTerm, searchMode, statusFilter]);

  const handleCreate = () => {
    setSelectedPromoter(null);
    setIsModalOpen(true);
  };

  const handleEdit = (promoter) => {
    setSelectedPromoter(promoter);
    setIsModalOpen(true);
  };

  const handleView = (promoter) => {
    setSelectedPromoter(promoter);
    setIsViewModalOpen(true);
  };

  const handleDelete = (promoter) => {
    setSelectedPromoter(promoter);
    setIsDeleteModalOpen(true);
  };

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      if (selectedPromoter) {
        await promoterService.updatePromoter(selectedPromoter.promoterId || selectedPromoter.id, payload);
        toast.success('Promoter updated successfully!');
      } else {
        await promoterService.createPromoter(payload);
        toast.success('Promoter created successfully!');
      }
      setIsModalOpen(false);
      setSelectedPromoter(null);
      await fetchPromoters();
    } catch (error) {
      console.error('Failed to save promoter:', error);
      toast.error(error.message || 'Failed to save promoter.');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!selectedPromoter) return;
    setSubmitting(true);
    try {
      await promoterService.deletePromoter(selectedPromoter.promoterId || selectedPromoter.id);
      toast.success('Promoter deleted successfully!');
      setIsDeleteModalOpen(false);
      setSelectedPromoter(null);
      await fetchPromoters();
    } catch (error) {
      console.error('Failed to delete promoter:', error);
      toast.error(error.message || 'Unable to delete promoter.');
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
          <span className="text-slate-700">Promoters</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">Promoter Directory</h1>
            <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">View and manage promoters from the connected backend service.</p>
          </div>
          <button
            type="button"
            onClick={handleCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2 text-xs font-bold text-white shadow-md transition hover:bg-[#0F766E]"
          >
            <PlusSquare className="h-4 w-4" />
            Add Promoter
          </button>
        </div>

        <PromoterFilterBar
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          searchMode={searchMode}
          setSearchMode={setSearchMode}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          showingCount={filteredPromoters.length}
          totalCount={promoters.length}
        />

        <PromoterTable
          promoters={filteredPromoters}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
          loading={loading}
        />
      </main>

      <PromoterModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        promoter={selectedPromoter}
        loading={submitting}
      />

      <PromoterViewModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        promoter={selectedPromoter}
      />

      <PromoterDeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        promoter={selectedPromoter}
        loading={submitting}
      />
    </div>
  );
}
