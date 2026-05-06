import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { documentsApi } from '../../../shared/api';
import type { BackendDocument } from '../../../shared/types/backend';
import { Button, Card, FormField, Input } from '../../../shared/ui';

export const DocumentsPage = () => {
  const { token } = useAuth();
  const [documents, setDocuments] = useState<BackendDocument[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [urlForm, setUrlForm] = useState({ title: '', source_url: '' });
  const [fileForm, setFileForm] = useState<{ title: string; file: File | null }>({
    title: '',
    file: null,
  });

  const loadDocuments = async () => {
    if (!token) return;
    try {
      const response = await documentsApi.list(token);
      setDocuments(response.documents);
    } catch (loadError) {
      if (loadError instanceof Error) {
        setError(loadError.message);
      }
    }
  };

  useEffect(() => {
    void loadDocuments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleCreateUrl = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
    setError(null);
    try {
      await documentsApi.createUrl(token, urlForm);
      setUrlForm({ title: '', source_url: '' });
      await loadDocuments();
    } catch (createError) {
      if (createError instanceof Error) {
        setError(createError.message);
      }
    }
  };

  const handleCreateFile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token || !fileForm.file) return;
    setError(null);
    try {
      await documentsApi.createFile(token, { title: fileForm.title, file: fileForm.file });
      setFileForm({ title: '', file: null });
      await loadDocuments();
    } catch (createError) {
      if (createError instanceof Error) {
        setError(createError.message);
      }
    }
  };

  const handleDeleteDocument = async (id: string) => {
    if (!token) return;
    try {
      await documentsApi.remove(token, id);
      await loadDocuments();
    } catch (deleteError) {
      if (deleteError instanceof Error) {
        setError(deleteError.message);
      }
    }
  };

  return (
    <div className="space-y-5">
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}

      <Card title="Add URL Document" description="Ingest a web URL into the tenant vector store.">
        <form className="grid grid-cols-1 gap-3 md:grid-cols-2" onSubmit={handleCreateUrl}>
          <FormField label="Title">
            <Input
              value={urlForm.title}
              onChange={(event) => setUrlForm((prev) => ({ ...prev, title: event.target.value }))}
              required
            />
          </FormField>
          <FormField label="Source URL">
            <Input
              type="url"
              value={urlForm.source_url}
              onChange={(event) =>
                setUrlForm((prev) => ({ ...prev, source_url: event.target.value }))
              }
              required
            />
          </FormField>
          <div className="md:col-span-2">
            <Button type="submit">Add URL</Button>
          </div>
        </form>
      </Card>

      <Card title="Upload File Document" description="Upload supported documents (pdf, docx, txt, etc.).">
        <form className="grid grid-cols-1 gap-3 md:grid-cols-2" onSubmit={handleCreateFile}>
          <FormField label="Title">
            <Input
              value={fileForm.title}
              onChange={(event) => setFileForm((prev) => ({ ...prev, title: event.target.value }))}
              required
            />
          </FormField>
          <FormField label="File">
            <Input
              type="file"
              onChange={(event) =>
                setFileForm((prev) => ({ ...prev, file: event.target.files?.[0] ?? null }))
              }
              required
            />
          </FormField>
          <div className="md:col-span-2">
            <Button type="submit">Upload File</Button>
          </div>
        </form>
      </Card>

      <Card title="Document List" description="Current ingest status per document.">
        <div className="space-y-2">
          {documents.map((document) => (
            <div key={document.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
              <div>
                <p className="text-sm font-medium text-slate-900">{document.title}</p>
                <p className="text-xs text-slate-600">
                  {document.source_type} • {document.status}
                </p>
              </div>
              <Button variant="danger" onClick={() => handleDeleteDocument(document.id)}>
                Delete
              </Button>
            </div>
          ))}
          {documents.length === 0 ? <p className="text-sm text-slate-600">No documents yet.</p> : null}
        </div>
      </Card>
    </div>
  );
};
