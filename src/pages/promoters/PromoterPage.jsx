import React, { useEffect, useMemo, useState } from 'react';
import PromoterFilterBar from '../../components/promoters/PromoterFilterBar';
import PromoterTable from '../../components/promoters/PromoterTable';
import PromoterModal from '../../components/promoters/PromoterModal';
import PromoterViewModal from '../../components/promoters/PromoterViewModal';
import PromoterDeleteConfirmModal from '../../components/promoters/PromoterDeleteConfirmModal';
import { promoterService } from '../../services/promoterService';
import { AlertCircle, PlusSquare, RefreshCw } from 'lucide-react';

export default function PromoterPage() {
  const [promoters, setPromoters] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchMode, setSearchMode] = useState('ID');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedPromoter, setSelectedPromoter] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchPromoters = async () => {
    setLoading(true);
    setErrorMsg('');

    try {
      const data = await promoterService.getAllPromoters();
      setPromoters(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch promoters:', error);
      setErrorMsg(error.message || 'Unable to load promoters from backend.');
      setPromoters([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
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
      } else {
        await promoterService.createPromoter(payload);
      }
      setIsModalOpen(false);
      setSelectedPromoter(null);
      await fetchPromoters();
    } catch (error) {
      console.error('Failed to save promoter:', error);
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!selectedPromoter) return;
    setSubmitting(true);
    try {
      await promoterService.deletePromoter(selectedPromoter.promoterId || selectedPromoter.id);
      setIsDeleteModalOpen(false);
      setSelectedPromoter(null);
      await fetchPromoters();
    } catch (error) {
      console.error('Failed to delete promoter:', error);
      setErrorMsg(error.message || 'Unable to delete promoter.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <main className="flex-1 p-6 sm:p-8 max-w-[1400px] w-full mx-auto">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-2">
          <span>Admin</span>
          <span>&gt;</span>
          <span className="text-slate-700">Promoters</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Promoter Directory</h1>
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

        {errorMsg && (
          <div className="mb-6 flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-500" />
              <div>
                <span className="block font-bold">Backend Connection Error</span>
                <span className="text-slate-600">{errorMsg}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={fetchPromoters}
              className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-1.5 font-bold text-rose-700 transition hover:bg-rose-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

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

      <PromoterViewModal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)} promoter={selectedPromoter} />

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
