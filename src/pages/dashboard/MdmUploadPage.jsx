import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileSpreadsheet,
  History,
  LoaderCircle,
  MapPin,
  Package,
  RefreshCw,
  Route,
  Search,
  Truck,
  Upload,
  Users,
  Warehouse,
  X,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { mdmService } from '../../services/mdmService';

const mdmEntities = [
  { id: 'PRODUCT', label: 'Products', icon: Package },
  { id: 'OUTLET', label: 'Outlets', icon: MapPin },
  { id: 'USER', label: 'Users', icon: Users },
  { id: 'BEAT', label: 'Beats', icon: Route },
  { id: 'DISTRIBUTOR', label: 'Distributors', icon: Truck },
  { id: 'WAREHOUSE', label: 'Warehouses', icon: Warehouse },
];

const statusStyles = {
  VALID: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  CREATED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  INVALID: 'border-rose-200 bg-rose-50 text-rose-700',
  FAILED: 'border-rose-200 bg-rose-50 text-rose-700',
};

const jobStatusStyles = {
  PENDING: 'border-amber-200 bg-amber-50 text-amber-700',
  PROCESSING: 'border-blue-200 bg-blue-50 text-blue-700',
  COMPLETED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  FAILED: 'border-rose-200 bg-rose-50 text-rose-700',
};

const isPassedStatus = (status) => status === 'VALID' || status === 'CREATED';

const csvEscape = (value) => {
  const text = value == null ? '' : String(value);
  const safe = text && '=+-@\t\r'.includes(text[0]) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
};

const formatDateTime = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const POLL_INTERVAL = 3000;
const SMALL_FILE_LIMIT = 500;

export default function MdmUploadPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const isAdmin = currentUser?.role === 'ADMIN';

  const fileInputRef = useRef(null);
  const pollTimerRef = useRef(null);
  const [selectedEntity, setSelectedEntity] = useState('PRODUCT');
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const [downloadingTemplate, setDownloadingTemplate] = useState(false);
  const [uploadingMode, setUploadingMode] = useState('');
  const [error, setError] = useState('');

  // Small file sync upload result (old flow)
  const [uploadResult, setUploadResult] = useState(null);
  const [rowFilter, setRowFilter] = useState('ALL');
  const [rowSearch, setRowSearch] = useState('');

  // Bulk upload state
  const [activeJob, setActiveJob] = useState(null);
  const [importingJobId, setImportingJobId] = useState(null);

  // History
  const [showHistory, setShowHistory] = useState(false);
  const [jobHistory, setJobHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [downloadingFailedId, setDownloadingFailedId] = useState(null);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const pollJobStatus = useCallback(
    (jobId) => {
      stopPolling();
      const poll = async () => {
        try {
          const job = await mdmService.getJobStatus(jobId);
          setActiveJob(job);
          if (job.status === 'COMPLETED' || job.status === 'FAILED') {
            stopPolling();
            if (job.status === 'COMPLETED') {
              const label = job.dryRun ? 'Validation' : 'Import';
              if (job.failedRows === 0) {
                toast.success(`${label} complete: ${job.passedRows} row(s) succeeded.`);
              } else {
                toast(`${label} complete: ${job.passedRows} passed, ${job.failedRows} failed.`, { icon: '⚠️' });
              }
            } else {
              toast.error(`Job failed: ${job.errorMessage || 'Unknown error'}`);
            }
          }
        } catch {
          // silent — keep polling
        }
      };
      poll();
      pollTimerRef.current = setInterval(poll, POLL_INTERVAL);
    },
    [stopPolling],
  );

  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setUploadResult(null);
    setActiveJob(null);
    setError('');
    setRowFilter('ALL');
    setRowSearch('');
    stopPolling();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleEntityChange = (entityId) => {
    if (uploadingMode) return;
    setSelectedEntity(entityId);
    clearSelectedFile();
  };

  const acceptFile = (file) => {
    if (!file) return;
    const name = file.name.toLowerCase();
    if (!name.endsWith('.xlsx') && !name.endsWith('.csv')) {
      setError('Only .xlsx and .csv files are supported.');
      toast.error('Only .xlsx and .csv files are supported.');
      return;
    }
    setSelectedFile(file);
    setUploadResult(null);
    setActiveJob(null);
    setError('');
    setRowFilter('ALL');
    setRowSearch('');
    stopPolling();
  };

  const handleDownloadTemplate = async () => {
    if (!isAdmin) return;
    setDownloadingTemplate(true);
    setError('');
    try {
      const blob = await mdmService.downloadTemplate(selectedEntity);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${selectedEntity.toLowerCase()}-template.xlsx`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success(`${selectedEntity.toLowerCase()}-template.xlsx downloaded.`);
    } catch (requestError) {
      const message = requestError.message || 'Unable to download template.';
      setError(message);
      toast.error(message);
    } finally {
      setDownloadingTemplate(false);
    }
  };

  const handleUpload = async (dryRun) => {
    if (!isAdmin || !selectedFile) return;
    setUploadingMode(dryRun ? 'dryRun' : 'import');
    setError('');
    setUploadResult(null);
    setActiveJob(null);
    stopPolling();

    try {
      // Use bulk async endpoint for all uploads
      const job = await mdmService.startBulkUpload(selectedEntity, selectedFile, dryRun);
      setActiveJob(job);
      toast.success(`${dryRun ? 'Validation' : 'Import'} started — processing in background.`);
      pollJobStatus(job.id);
    } catch (requestError) {
      const message = requestError.message || 'Bulk upload failed.';
      setError(message);
      toast.error(message);
    } finally {
      setUploadingMode('');
    }
  };

  const handleImportFromValidation = async (jobId) => {
    if (!isAdmin) return;
    setImportingJobId(jobId);
    setError('');
    try {
      const job = await mdmService.startImportFromValidation(jobId);
      setActiveJob(job);
      toast.success('Import started from validated file.');
      pollJobStatus(job.id);
    } catch (requestError) {
      const message = requestError.message || 'Could not start import.';
      setError(message);
      toast.error(message);
    } finally {
      setImportingJobId(null);
    }
  };

  const handleDownloadFailedRows = async (jobId) => {
    setDownloadingFailedId(jobId);
    try {
      const blob = await mdmService.downloadFailedRows(jobId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `failed-rows-${jobId}.xlsx`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success('Failed rows file downloaded.');
    } catch (requestError) {
      toast.error(requestError.message || 'Could not download failed rows.');
    } finally {
      setDownloadingFailedId(null);
    }
  };

  const loadHistory = async () => {
    setLoadingHistory(true);
    try {
      const history = await mdmService.getJobHistory();
      setJobHistory(Array.isArray(history) ? history : []);
    } catch {
      toast.error('Could not load upload history.');
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleToggleHistory = () => {
    const next = !showHistory;
    setShowHistory(next);
    if (next) loadHistory();
  };

  // Sync upload results (old flow)
  const hasTempPasswords = useMemo(
    () => Boolean(uploadResult?.rows?.some((row) => Boolean(row.temporaryPassword))),
    [uploadResult],
  );

  const filteredRows = useMemo(() => {
    const rows = Array.isArray(uploadResult?.rows) ? uploadResult.rows : [];
    const query = rowSearch.trim().toLowerCase();
    return rows.filter((row) => {
      if (rowFilter === 'PASSED' && !isPassedStatus(row.status)) return false;
      if (rowFilter === 'FAILED' && isPassedStatus(row.status)) return false;
      if (!query) return true;
      return [String(row.row), row.key, row.status, row.message]
        .some((value) => value?.toLowerCase().includes(query));
    });
  }, [uploadResult, rowFilter, rowSearch]);

  const handleCopyPassword = async (password) => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      toast.success('Temporary password copied.');
    } catch {
      toast.error('Unable to copy to clipboard.');
    }
  };

  const handleExportResults = () => {
    if (!uploadResult?.rows?.length) return;
    const headers = ['Row', 'Key', 'Status', 'Message', ...(hasTempPasswords ? ['Temporary Password'] : [])];
    const lines = [
      headers.map(csvEscape).join(','),
      ...uploadResult.rows.map((row) => [
        row.row,
        row.key || '',
        row.status || '',
        row.message || '',
        ...(hasTempPasswords ? [row.temporaryPassword || ''] : []),
      ].map(csvEscape).join(',')),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(uploadResult.entity || selectedEntity).toLowerCase()}-${uploadResult.dryRun ? 'validation' : 'import'}-results.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!isAdmin) {
    return (
      <main className="flex-1 overflow-y-auto p-6 sm:p-8">
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-800">
          Bulk upload is available to administrators only.
        </p>
      </main>
    );
  }

  const activeEntityMeta = mdmEntities.find((entity) => entity.id === selectedEntity) || mdmEntities[0];
  const isJobActive = activeJob && (activeJob.status === 'PENDING' || activeJob.status === 'PROCESSING');
  const isJobDone = activeJob && (activeJob.status === 'COMPLETED' || activeJob.status === 'FAILED');
  const progressPct = activeJob && activeJob.totalRows > 0
    ? Math.round((activeJob.processedRows / activeJob.totalRows) * 100)
    : 0;

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
      <div className="mx-auto max-w-[1400px]">
        {/* Header */}
        <div className="mb-4 sm:mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 sm:mb-2 text-xs font-semibold text-slate-400">Admin</p>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900">
              Bulk Upload (MDM)
            </h1>
          </div>
          <div className="flex gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={handleToggleHistory}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <History className="h-4 w-4 text-[#0D9488]" />
              {showHistory ? 'Hide History' : 'Upload History'}
            </button>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              disabled={downloadingTemplate || Boolean(uploadingMode)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
            >
              {downloadingTemplate ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4 text-[#0D9488]" />}
              {downloadingTemplate ? 'Downloading...' : `Template (.xlsx)`}
            </button>
          </div>
        </div>

        {/* Entity selector */}
        <div className="mb-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {mdmEntities.map((entity) => {
            const Icon = entity.icon;
            const active = selectedEntity === entity.id;
            return (
              <button
                key={entity.id}
                type="button"
                onClick={() => handleEntityChange(entity.id)}
                disabled={Boolean(uploadingMode) || isJobActive}
                className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
                  active
                    ? 'border-[#0D9488] bg-teal-50/70 text-teal-900 shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className={`rounded-xl p-2 ${active ? 'bg-[#0D9488] text-white' : 'bg-slate-100 text-slate-500'}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold">{entity.label}</p>
                  <p className="text-[11px] font-semibold text-slate-400">{entity.id}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* File upload zone */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragActive(false);
              acceptFile(event.dataTransfer.files?.[0]);
            }}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition ${
              dragActive
                ? 'border-[#0D9488] bg-teal-50/50'
                : 'border-slate-200 bg-slate-50/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
              onChange={(event) => acceptFile(event.target.files?.[0])}
              className="hidden"
            />
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-[#0D9488]">
              <FileSpreadsheet className="h-6 w-6" />
            </div>

            {selectedFile ? (
              <div className="flex flex-col items-center gap-2">
                <div className="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-800">
                  <span className="max-w-[260px] truncate">{selectedFile.name}</span>
                  <span className="text-xs font-medium text-slate-400">
                    ({Math.max(1, Math.round(selectedFile.size / 1024))} KB)
                  </span>
                  <button
                    type="button"
                    onClick={clearSelectedFile}
                    disabled={Boolean(uploadingMode) || isJobActive}
                    aria-label="Remove selected file"
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={Boolean(uploadingMode) || isJobActive}
                  className="text-xs font-bold text-[#0D9488] hover:underline"
                >
                  Choose a different file
                </button>
              </div>
            ) : (
              <>
                <p className="text-sm font-bold text-slate-800">
                  Drop your {activeEntityMeta.label.toLowerCase()} .xlsx or .csv file here
                </p>
                <p className="mt-1 text-xs text-slate-400">Supports up to 50,000 rows — processed in background</p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={Boolean(uploadingMode) || isJobActive}
                  className="mt-3 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50"
                >
                  <Upload className="h-3.5 w-3.5 text-[#0D9488]" />
                  Select file
                </button>
              </>
            )}
          </div>

          <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={() => handleUpload(true)}
              disabled={!selectedFile || Boolean(uploadingMode) || isJobActive}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploadingMode === 'dryRun' ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4 text-[#0D9488]" />}
              {uploadingMode === 'dryRun' ? 'Starting...' : 'Validate (Dry Run)'}
            </button>
            <button
              type="button"
              onClick={() => handleUpload(false)}
              disabled={!selectedFile || Boolean(uploadingMode) || isJobActive}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploadingMode === 'import' ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {uploadingMode === 'import' ? 'Starting...' : 'Import'}
            </button>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div role="alert" className="mb-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Bulk Job Progress Card */}
        {activeJob && (
          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <h2 className="text-base font-extrabold text-slate-900">
                    {activeJob.dryRun ? 'Validation' : 'Import'} — {activeJob.entity}
                  </h2>
                  <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${jobStatusStyles[activeJob.status] || 'border-slate-200 bg-slate-100 text-slate-600'}`}>
                    {activeJob.status === 'PROCESSING' && <LoaderCircle className="h-3 w-3 animate-spin" />}
                    {activeJob.status === 'PENDING' && <Clock className="h-3 w-3" />}
                    {activeJob.status === 'COMPLETED' && <CheckCircle2 className="h-3 w-3" />}
                    {activeJob.status === 'FAILED' && <XCircle className="h-3 w-3" />}
                    {activeJob.status}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-slate-500">
                      {activeJob.processedRows.toLocaleString()} / {activeJob.totalRows.toLocaleString()} rows
                    </span>
                    <span className="text-xs font-bold text-slate-700">{progressPct}%</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ease-out ${
                        activeJob.status === 'FAILED' ? 'bg-rose-500' : 'bg-[#0D9488]'
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Stats */}
                <div className="flex flex-wrap gap-4 text-xs">
                  <div>
                    <span className="font-semibold text-slate-400">Passed: </span>
                    <span className="font-bold text-emerald-700">{activeJob.passedRows.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-400">Failed: </span>
                    <span className="font-bold text-rose-700">{activeJob.failedRows.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-400">File: </span>
                    <span className="font-bold text-slate-700">{activeJob.fileName}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-400">Started: </span>
                    <span className="font-bold text-slate-700">{formatDateTime(activeJob.createdAt)}</span>
                  </div>
                </div>

                {activeJob.errorMessage && (
                  <p className="mt-2 text-xs font-medium text-rose-600">{activeJob.errorMessage}</p>
                )}
              </div>

              {/* Actions for completed job */}
              {isJobDone && (
                <div className="flex flex-col gap-2 sm:items-end">
                  {activeJob.status === 'COMPLETED' && activeJob.failedRows > 0 && (
                    <button
                      type="button"
                      onClick={() => handleDownloadFailedRows(activeJob.id)}
                      disabled={downloadingFailedId === activeJob.id}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                    >
                      {downloadingFailedId === activeJob.id ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                      Download Failed Rows
                    </button>
                  )}
                  {activeJob.status === 'COMPLETED' && activeJob.dryRun && activeJob.passedRows > 0 && !activeJob.importTriggered && (
                    <button
                      type="button"
                      onClick={() => handleImportFromValidation(activeJob.id)}
                      disabled={importingJobId === activeJob.id}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D9488] px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#0F766E] disabled:opacity-60"
                    >
                      {importingJobId === activeJob.id ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                      Import Validated Rows
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={clearSelectedFile}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    <X className="h-3.5 w-3.5" />
                    Clear
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Upload History Panel */}
        {showHistory && (
          <section className="mb-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 p-4">
              <h2 className="text-sm font-extrabold text-slate-900">Upload History</h2>
              <button
                type="button"
                onClick={loadHistory}
                disabled={loadingHistory}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingHistory ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
            {loadingHistory && jobHistory.length === 0 ? (
              <div className="flex items-center justify-center p-8">
                <LoaderCircle className="h-5 w-5 animate-spin text-slate-400" />
              </div>
            ) : jobHistory.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">No upload history yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px] text-left text-xs">
                  <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Entity</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Rows</th>
                      <th className="px-4 py-3">Passed</th>
                      <th className="px-4 py-3">Failed</th>
                      <th className="px-4 py-3">File</th>
                      <th className="px-4 py-3">Started</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {jobHistory.map((job) => (
                      <tr key={job.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-bold text-slate-800">{job.entity}</td>
                        <td className="px-4 py-3">
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${job.dryRun ? 'bg-blue-50 text-blue-700' : 'bg-emerald-50 text-emerald-700'}`}>
                            {job.dryRun ? 'Validation' : 'Import'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${jobStatusStyles[job.status] || ''}`}>
                            {job.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-700">{job.totalRows?.toLocaleString() ?? '—'}</td>
                        <td className="px-4 py-3 font-semibold text-emerald-700">{job.passedRows?.toLocaleString() ?? '—'}</td>
                        <td className="px-4 py-3 font-semibold text-rose-700">{job.failedRows?.toLocaleString() ?? '—'}</td>
                        <td className="px-4 py-3 max-w-[150px] truncate text-slate-600" title={job.fileName}>{job.fileName || '—'}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-slate-600">{formatDateTime(job.createdAt)}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            {job.status === 'COMPLETED' && job.failedRows > 0 && (
                              <button
                                type="button"
                                onClick={() => handleDownloadFailedRows(job.id)}
                                disabled={downloadingFailedId === job.id}
                                title="Download failed rows"
                                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-60"
                              >
                                {downloadingFailedId === job.id ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                              </button>
                            )}
                            {job.status === 'COMPLETED' && job.dryRun && job.passedRows > 0 && !job.importTriggered && (
                              <button
                                type="button"
                                onClick={() => handleImportFromValidation(job.id)}
                                disabled={importingJobId === job.id}
                                title="Import validated rows"
                                className="rounded-lg p-1.5 text-[#0D9488] hover:bg-teal-50 disabled:opacity-60"
                              >
                                {importingJobId === job.id ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                              </button>
                            )}
                            {(job.status === 'PENDING' || job.status === 'PROCESSING') && (
                              <button
                                type="button"
                                onClick={() => pollJobStatus(job.id)}
                                title="Track this job"
                                className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50"
                              >
                                <RefreshCw className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Sync upload results (old flow — kept for small file fallback) */}
        {uploadResult && (
          <section className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                  {uploadResult.dryRun ? 'Checked Rows' : 'Processed Rows'}
                </p>
                <p className="mt-1.5 text-2xl font-extrabold text-slate-900">{uploadResult.total ?? 0}</p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-sm">
                <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                  {uploadResult.dryRun ? 'Valid' : 'Created'}
                </p>
                <p className="mt-1.5 text-2xl font-extrabold text-emerald-800">{uploadResult.passed ?? 0}</p>
              </div>
              <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 shadow-sm">
                <p className="text-[11px] font-bold uppercase tracking-wide text-rose-700">
                  {uploadResult.dryRun ? 'Invalid' : 'Failed'}
                </p>
                <p className="mt-1.5 text-2xl font-extrabold text-rose-800">{uploadResult.failed ?? 0}</p>
              </div>
            </div>

            {Array.isArray(uploadResult.notes) && uploadResult.notes.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-medium text-amber-900">
                <ul className="list-inside list-disc space-y-1">
                  {uploadResult.notes.map((note, index) => (
                    <li key={`${index}-${note}`}>{note}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'ALL', label: `All (${uploadResult.rows.length})` },
                    { id: 'PASSED', label: `${uploadResult.dryRun ? 'Valid' : 'Created'} (${uploadResult.passed})` },
                    { id: 'FAILED', label: `${uploadResult.dryRun ? 'Invalid' : 'Failed'} (${uploadResult.failed})` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setRowFilter(tab.id)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        rowFilter === tab.id
                          ? 'bg-[#0D9488] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative sm:w-56">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="search"
                      value={rowSearch}
                      onChange={(event) => setRowSearch(event.target.value)}
                      placeholder="Search row, key or error"
                      className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleExportResults}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export CSV
                  </button>
                </div>
              </div>

              {filteredRows.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-500">No matching rows found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left text-xs sm:text-sm">
                    <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="w-20 px-4 py-3">Row</th>
                        <th className="px-4 py-3">Key</th>
                        <th className="w-28 px-4 py-3">Status</th>
                        <th className="px-4 py-3">Details</th>
                        {hasTempPasswords && <th className="px-4 py-3">Temporary Password</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredRows.map((item, index) => {
                        const passed = isPassedStatus(item.status);
                        return (
                          <tr key={`${item.row}-${item.key || index}`} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3 font-bold text-slate-700">#{item.row}</td>
                            <td className="px-4 py-3 font-semibold text-slate-800">{item.key || '—'}</td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusStyles[item.status] || 'border-slate-200 bg-slate-100 text-slate-600'}`}>
                                {passed ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                                {item.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-slate-600">{item.message || '—'}</td>
                            {hasTempPasswords && (
                              <td className="px-4 py-3">
                                {item.temporaryPassword ? (
                                  <div className="inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1">
                                    <code className="text-xs font-bold text-slate-900">{item.temporaryPassword}</code>
                                    <button
                                      type="button"
                                      onClick={() => handleCopyPassword(item.temporaryPassword)}
                                      aria-label={`Copy temporary password for ${item.key || `row ${item.row}`}`}
                                      className="rounded p-0.5 text-amber-800 hover:bg-amber-100"
                                    >
                                      <Copy className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-slate-400">—</span>
                                )}
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
