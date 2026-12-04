import { useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  LoaderCircle,
  MapPin,
  Package,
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

const isPassedStatus = (status) => status === 'VALID' || status === 'CREATED';

const csvEscape = (value) => {
  const text = value == null ? '' : String(value);
  const safe = text && '=+-@\t\r'.includes(text[0]) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
};

export default function MdmUploadPage() {
  const { user: authUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const isAdmin = currentUser?.role === 'ADMIN';

  const fileInputRef = useRef(null);
  const [selectedEntity, setSelectedEntity] = useState('PRODUCT');
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const [downloadingTemplate, setDownloadingTemplate] = useState(false);
  const [uploadingMode, setUploadingMode] = useState(''); // 'dryRun' | 'import' | ''
  const [error, setError] = useState('');
  const [uploadResult, setUploadResult] = useState(null);

  const [rowFilter, setRowFilter] = useState('ALL');
  const [rowSearch, setRowSearch] = useState('');

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setUploadResult(null);
    setError('');
    setRowFilter('ALL');
    setRowSearch('');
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
    if (!file.name.toLowerCase().endsWith('.xlsx')) {
      setError('Only .xlsx files are supported.');
      toast.error('Only .xlsx files are supported.');
      return;
    }
    setSelectedFile(file);
    setUploadResult(null);
    setError('');
    setRowFilter('ALL');
    setRowSearch('');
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
    try {
      const response = await mdmService.uploadFile(selectedEntity, selectedFile, dryRun);
      if (!response || !Array.isArray(response.rows)) {
        throw new Error('Backend returned an unexpected upload response.');
      }
      setUploadResult(response);
      setRowFilter('ALL');
      setRowSearch('');

      if (dryRun) {
        if (response.failed === 0) {
          toast.success(`Validation passed: ${response.passed} row(s) ready to import.`);
        } else {
          toast(`Validation finished: ${response.passed} valid, ${response.failed} invalid.`, {
            icon: '⚠️',
          });
        }
      } else if (response.failed === 0) {
        toast.success(`Imported ${response.passed} row(s) successfully.`);
      } else {
        toast(`Import finished: ${response.passed} created, ${response.failed} failed.`, {
          icon: '⚠️',
        });
      }
    } catch (requestError) {
      const message = requestError.message || 'Bulk upload failed.';
      setError(message);
      toast.error(message);
    } finally {
      setUploadingMode('');
    }
  };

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

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-4 sm:mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 sm:mb-2 text-xs font-semibold text-slate-400">Admin</p>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900">
              Bulk Upload (MDM)
            </h1>
          </div>
          <button
            type="button"
            onClick={handleDownloadTemplate}
            disabled={downloadingTemplate || Boolean(uploadingMode)}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60 sm:self-auto"
          >
            {downloadingTemplate ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4 text-[#0D9488]" />}
            {downloadingTemplate ? 'Downloading...' : `Download ${activeEntityMeta.label} Template (.xlsx)`}
          </button>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {mdmEntities.map((entity) => {
            const Icon = entity.icon;
            const active = selectedEntity === entity.id;
            return (
              <button
                key={entity.id}
                type="button"
                onClick={() => handleEntityChange(entity.id)}
                disabled={Boolean(uploadingMode)}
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
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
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
                    disabled={Boolean(uploadingMode)}
                    aria-label="Remove selected file"
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={Boolean(uploadingMode)}
                  className="text-xs font-bold text-[#0D9488] hover:underline"
                >
                  Choose a different file
                </button>
              </div>
            ) : (
              <>
                <p className="text-sm font-bold text-slate-800">
                  Drop your {activeEntityMeta.label.toLowerCase()} .xlsx file here
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={Boolean(uploadingMode)}
                  className="mt-3 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50"
                >
                  <Upload className="h-3.5 w-3.5 text-[#0D9488]" />
                  Select .xlsx file
                </button>
              </>
            )}
          </div>

          <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={() => handleUpload(true)}
              disabled={!selectedFile || Boolean(uploadingMode)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploadingMode === 'dryRun' ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4 text-[#0D9488]" />}
              {uploadingMode === 'dryRun' ? 'Validating...' : 'Validate (Dry Run)'}
            </button>
            <button
              type="button"
              onClick={() => handleUpload(false)}
              disabled={!selectedFile || Boolean(uploadingMode) || (uploadResult?.dryRun && uploadResult.passed === 0)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploadingMode === 'import' ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {uploadingMode === 'import' ? 'Importing...' : 'Import Valid Rows'}
            </button>
          </div>
        </section>

        {error && (
          <div role="alert" className="mb-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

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
