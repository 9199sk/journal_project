import {
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  FileUp,
  Globe,
  Lock,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { SearchBar } from '../../components/common/SearchBar.jsx';
import { Alert } from '../../components/ui/Alert.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';
import {
  deleteAdminDocument,
  fetchAdminDocumentBlob,
  fetchAdminDocuments,
  fetchAdminStats,
  publishAdminDocument,
  unpublishAdminDocument,
  updateAdminDocument,
  uploadAdminDocument,
} from '../../services/adminDocuments.api.js';

export const AdminDashboardPage = () => {
  useDocumentMeta({
    title: 'Admin Dashboard',
    description: 'Manage research PDF uploads, publishing status, current issue assignment, and archives.',
  });

  const [stats, setStats] = useState(null);
  const [docsState, setDocsState] = useState({
    loading: true,
    items: [],
    meta: null,
    error: null,
  });

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [page, setPage] = useState(1);

  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const [previewModal, setPreviewModal] = useState({ open: false, title: '', url: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      authorName: '',
      publicationYear: new Date().getFullYear(),
      category: '',
      volume: '',
      issueNumber: '',
      abstract: '',
      isCurrentIssue: false,
      isPublished: false,
    },
  });

  const loadDashboardData = useCallback(async () => {
    setDocsState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const [statsRes, docsRes] = await Promise.all([
        fetchAdminStats(),
        fetchAdminDocuments({
          search,
          isPublished: statusFilter,
          publicationYear: yearFilter,
          page,
          limit: 10,
        }),
      ]);
      setStats(statsRes);
      setDocsState({
        loading: false,
        items: docsRes.items,
        meta: docsRes.meta,
        error: null,
      });
    } catch (err) {
      setDocsState({
        loading: false,
        items: [],
        meta: null,
        error: err.response?.data?.message || 'Failed to load dashboard data.',
      });
    }
  }, [search, statusFilter, yearFilter, page]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, yearFilter]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  useEffect(() => {
    return () => {
      if (previewModal.url) {
        URL.revokeObjectURL(previewModal.url);
      }
    };
  }, [previewModal.url]);

  const onUploadSubmit = async (values) => {
    setUploadError(null);
    const file = values.pdfFile?.[0];
    if (!file) {
      setUploadError('Please select a PDF file.');
      return;
    }
    if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
      setUploadError('Only PDF (.pdf) files are allowed.');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setUploadError('PDF file size must not exceed 20 MB.');
      return;
    }

    const formData = new FormData();
    formData.append('pdf', file);
    formData.append('title', values.title);
    formData.append('authorName', values.authorName);
    formData.append('publicationYear', String(values.publicationYear));
    formData.append('category', values.category);
    formData.append('abstract', values.abstract);
    if (values.volume) formData.append('volume', String(values.volume));
    if (values.issueNumber) formData.append('issueNumber', String(values.issueNumber));
    formData.append('isCurrentIssue', String(Boolean(values.isCurrentIssue)));
    formData.append('isPublished', String(Boolean(values.isPublished)));

    setUploading(true);
    try {
      const created = await uploadAdminDocument(formData);
      setActionMessage(`Uploaded "${created.title}" successfully.`);
      reset();
      setShowUploadForm(false);
      await loadDashboardData();
    } catch (err) {
      const detail = err.response?.data?.details?.[0]?.message;
      setUploadError(detail || err.response?.data?.message || 'Document upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleTogglePublish = async (doc) => {
    setBusyId(doc._id);
    setActionMessage(null);
    try {
      if (doc.isPublished) {
        await unpublishAdminDocument(doc._id);
        setActionMessage(`"${doc.title}" unpublished and hidden from public website.`);
      } else {
        await publishAdminDocument(doc._id);
        setActionMessage(`"${doc.title}" published to public website.`);
      }
      await loadDashboardData();
    } catch (err) {
      setDocsState((prev) => ({
        ...prev,
        error: err.response?.data?.message || 'Failed to update publish status.',
      }));
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleCurrentIssue = async (doc) => {
    setBusyId(doc._id);
    try {
      await updateAdminDocument(doc._id, { isCurrentIssue: !doc.isCurrentIssue });
      setActionMessage(
        `"${doc.title}" ${!doc.isCurrentIssue ? 'added to' : 'removed from'} Current Issue.`
      );
      await loadDashboardData();
    } catch (err) {
      setDocsState((prev) => ({
        ...prev,
        error: err.response?.data?.message || 'Failed to update current issue flag.',
      }));
    } finally {
      setBusyId(null);
    }
  };

  const handlePreview = async (doc) => {
    setBusyId(doc._id);
    try {
      const blob = await fetchAdminDocumentBlob(doc._id, 'preview');
      const objectUrl = URL.createObjectURL(blob);
      setPreviewModal((prev) => {
        if (prev.url) URL.revokeObjectURL(prev.url);
        return { open: true, title: doc.title, url: objectUrl };
      });
    } catch (err) {
      setDocsState((prev) => ({
        ...prev,
        error: err.response?.data?.message || 'Failed to load PDF preview.',
      }));
    } finally {
      setBusyId(null);
    }
  };

  const handleDownload = async (doc) => {
    setBusyId(doc._id);
    try {
      const blob = await fetchAdminDocumentBlob(doc._id, 'download');
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = doc.file?.originalName || `${doc.title}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      setDocsState((prev) => ({
        ...prev,
        error: err.response?.data?.message || 'Failed to download PDF.',
      }));
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget._id);
    try {
      await deleteAdminDocument(deleteTarget._id);
      setActionMessage(`Deleted "${deleteTarget.title}" permanently.`);
      setDeleteTarget(null);
      await loadDashboardData();
    } catch (err) {
      setDocsState((prev) => ({
        ...prev,
        error: err.response?.data?.message || 'Failed to delete document.',
      }));
    } finally {
      setBusyId(null);
    }
  };

  const statCards = [
    { label: 'Total Documents', value: stats?.totalDocuments ?? 0, icon: FileText, tone: 'navy' },
    { label: 'Published (Public)', value: stats?.publishedDocuments ?? 0, icon: Globe, tone: 'teal' },
    { label: 'Unpublished (Private)', value: stats?.unpublishedDocuments ?? 0, icon: Lock, tone: 'gold' },
    { label: 'Current Issue', value: stats?.currentIssueDocuments ?? 0, icon: BookOpen, tone: 'navy' },
    { label: 'Total Downloads', value: stats?.totalDownloads ?? 0, icon: Download, tone: 'neutral' },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-navy-900">
            Research Document Management
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Upload PDFs, manage publication visibility, assign Current Issue documents, and preview
            or remove files.
          </p>
        </div>
        <Button onClick={() => setShowUploadForm((prev) => !prev)}>
          <FileUp className="h-4 w-4" aria-hidden="true" />
          {showUploadForm ? 'Close Upload Form' : 'Upload Research PDF'}
        </Button>
      </div>

      {actionMessage && (
        <Alert variant="success" title="Success">
          {actionMessage}
        </Alert>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} padding="p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">{item.label}</p>
                <Icon className="h-4 w-4 text-navy-800" aria-hidden="true" />
              </div>
              <p className="mt-2 font-serif text-2xl font-bold text-navy-900">{item.value}</p>
            </Card>
          );
        })}
      </div>

      {/* Upload Form */}
      {showUploadForm && (
        <Card>
          <h3 className="font-serif text-lg font-bold text-navy-900">
            Upload New Research Document (PDF)
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Uploaded documents remain private until published.
          </p>

          {uploadError && (
            <Alert variant="error" title="Upload Error" className="mt-4">
              {uploadError}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onUploadSubmit)} className="mt-5 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="doc-title"
                label="Document Title *"
                placeholder="Empirical Analysis of Public Policy"
                error={errors.title?.message}
                {...register('title', {
                  required: 'Document title is required.',
                  minLength: { value: 3, message: 'Title must be at least 3 characters.' },
                })}
              />

              <Input
                id="doc-author"
                label="Author Name(s) *"
                placeholder="Dr. Jane Researcher, Prof. Alan Scholar"
                error={errors.authorName?.message}
                {...register('authorName', {
                  required: 'Author name is required.',
                  minLength: { value: 2, message: 'Author name is required.' },
                })}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <Input
                id="doc-year"
                type="number"
                label="Publication Year *"
                error={errors.publicationYear?.message}
                {...register('publicationYear', {
                  required: 'Year is required.',
                  min: { value: 1900, message: 'Year >= 1900.' },
                  max: { value: 2100, message: 'Year <= 2100.' },
                })}
              />

              <Input
                id="doc-category"
                label="Category *"
                placeholder="Public Administration"
                error={errors.category?.message}
                {...register('category', {
                  required: 'Category is required.',
                })}
              />

              <Input
                id="doc-volume"
                type="number"
                label="Volume (Optional)"
                placeholder="1"
                {...register('volume')}
              />

              <Input
                id="doc-issue"
                type="number"
                label="Issue Number (Optional)"
                placeholder="1"
                {...register('issueNumber')}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="doc-abstract" className="block text-sm font-medium text-slate-700">
                Abstract / Description *
              </label>
              <textarea
                id="doc-abstract"
                rows={4}
                placeholder="Enter structured abstract or document summary..."
                className={`block w-full rounded-md border px-3 py-2 text-sm text-slate-900 focus:border-navy-700 focus:outline-none focus:ring-1 focus:ring-navy-700 ${
                  errors.abstract ? 'border-red-500' : 'border-slate-300'
                }`}
                {...register('abstract', {
                  required: 'Abstract or description is required.',
                  minLength: { value: 10, message: 'Abstract must be at least 10 characters.' },
                })}
              />
              {errors.abstract && (
                <p className="text-xs text-red-600">{errors.abstract.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="doc-pdf" className="block text-sm font-medium text-slate-700">
                PDF File (Max 20 MB) *
              </label>
              <input
                id="doc-pdf"
                type="file"
                accept="application/pdf,.pdf"
                className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-md file:border file:border-slate-300 file:bg-slate-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-navy-900 hover:file:bg-slate-100"
                {...register('pdfFile', { required: 'PDF file is required.' })}
              />
              {errors.pdfFile && (
                <p className="text-xs text-red-600">{errors.pdfFile.message}</p>
              )}
            </div>

            <div className="flex flex-wrap gap-6 pt-1">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 text-navy-900"
                  {...register('isCurrentIssue')}
                />
                <span>Include in Current Issue</span>
              </label>

              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 text-navy-900"
                  {...register('isPublished')}
                />
                <span>Publish immediately to public website</span>
              </label>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" disabled={uploading}>
                <FileUp className="h-4 w-4" aria-hidden="true" />
                {uploading ? 'Uploading PDF...' : 'Save & Upload Document'}
              </Button>
              <Button variant="secondary" onClick={() => setShowUploadForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Search & Filters */}
      <Card padding="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search title, author, category..."
            className="w-full sm:w-80"
          />

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by publish status"
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
            >
              <option value="">All Statuses</option>
              <option value="true">Published</option>
              <option value="false">Unpublished (Private)</option>
            </select>

            <input
              type="number"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              placeholder="Year"
              aria-label="Filter by year"
              className="w-28 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
            />
          </div>
        </div>
      </Card>

      {/* Documents Table */}
      <Card padding="p-0">
        {docsState.loading && (
          <div className="py-12 text-center">
            <Spinner label="Loading uploaded documents..." />
          </div>
        )}

        {!docsState.loading && docsState.error && (
          <div className="p-6">
            <Alert variant="error" title="Error">
              {docsState.error}
            </Alert>
          </div>
        )}

        {!docsState.loading && !docsState.error && docsState.items.length === 0 && (
          <div className="p-6">
            <EmptyState
              title="No documents uploaded yet"
              description="Use the Upload Research PDF button above to add your first research document."
            />
          </div>
        )}

        {!docsState.loading && !docsState.error && docsState.items.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Document</th>
                    <th className="px-4 py-3">Category / Issue</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Downloads</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {docsState.items.map((doc) => (
                    <tr key={doc._id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3.5">
                        <p className="font-serif font-bold text-navy-900">{doc.title}</p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {doc.authorName} &bull; {doc.publicationYear}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-700">
                        <p className="font-medium">{doc.category}</p>
                        {doc.volume && doc.issueNumber && (
                          <p className="text-slate-500">
                            Vol. {doc.volume}, Issue {doc.issueNumber}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col items-start gap-1">
                          <Badge tone={doc.isPublished ? 'teal' : 'gold'}>
                            {doc.isPublished ? 'Published' : 'Private Draft'}
                          </Badge>
                          <button
                            type="button"
                            disabled={busyId === doc._id}
                            onClick={() => handleToggleCurrentIssue(doc)}
                            className={`text-[11px] font-medium hover:underline ${
                              doc.isCurrentIssue ? 'text-navy-800' : 'text-slate-400'
                            }`}
                          >
                            {doc.isCurrentIssue ? '★ Current Issue' : '+ Mark Current Issue'}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
                        {doc.downloadCount ?? 0}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={busyId === doc._id}
                            onClick={() => handlePreview(doc)}
                            title="Preview PDF"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Preview
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={busyId === doc._id}
                            onClick={() => handleDownload(doc)}
                            title="Download PDF"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            Download
                          </Button>
                          <Button
                            variant={doc.isPublished ? 'secondary' : 'accent'}
                            size="sm"
                            disabled={busyId === doc._id}
                            onClick={() => handleTogglePublish(doc)}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {doc.isPublished ? 'Unpublish' : 'Publish'}
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={busyId === doc._id}
                            onClick={() => setDeleteTarget(doc)}
                            title="Delete document"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 pb-4">
              <Pagination meta={docsState.meta} onPageChange={setPage} />
            </div>
          </>
        )}
      </Card>

      {/* PDF Preview Modal */}
      {previewModal.open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="PDF Preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
        >
          <div className="flex h-[85vh] w-full max-w-5xl flex-col rounded-md border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
              <h3 className="truncate font-serif text-base font-bold text-navy-900">
                Preview: {previewModal.title}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewModal({ open: false, title: '', url: '' })}
                aria-label="Close preview"
                className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <iframe
              title={previewModal.title}
              src={previewModal.url}
              className="w-full flex-1 border-0"
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Delete"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
        >
          <Card className="w-full max-w-md">
            <h3 className="font-serif text-lg font-bold text-navy-900">Delete Document</h3>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to permanently delete{' '}
              <strong className="text-navy-900">&ldquo;{deleteTarget.title}&rdquo;</strong>? This
              removes both the database record and stored PDF file.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                disabled={busyId === deleteTarget._id}
                onClick={confirmDelete}
              >
                {busyId === deleteTarget._id ? 'Deleting...' : 'Delete Permanently'}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
