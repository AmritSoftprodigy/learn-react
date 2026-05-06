import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { apiKeysApi, clientsApi, usersApi } from '../../../shared/api';
import { env } from '../../../shared/config/env';
import type { BackendApiKey, BackendUser } from '../../../shared/types/backend';
import { Button, Card, FormField, Input } from '../../../shared/ui';

export const ClientDashboardPage = () => {
  const { token } = useAuth();
  const [users, setUsers] = useState<BackendUser[]>([]);
  const [publicApiKey, setPublicApiKey] = useState<BackendApiKey | null>(null);
  const [embedSnippet, setEmbedSnippet] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'member' as 'admin' | 'member',
  });

  const loadData = async () => {
    if (!token) return;
    setError(null);
    setMessage(null);
    try {
      const [usersRes, keyRes, embedConfig] = await Promise.all([
        usersApi.list(token),
        apiKeysApi.getMyPublic(token),
        clientsApi.embedConfig(token),
      ]);
      setUsers(usersRes.users);
      setPublicApiKey(keyRes.apiKey);
      setEmbedSnippet(`<script src="${env.apiBaseUrl}${embedConfig.embed_script_url}"></script>
<script>
window.RagSasChat.init({
  apiKey: "${keyRes.apiKey.key}",
  baseUrl: "${env.apiBaseUrl}",
  title: "Support"
});
</script>`);
    } catch (loadError) {
      if (loadError instanceof Error) {
        setError(loadError.message);
      } else {
        setError('Failed to load dashboard data');
      }
    }
  };

  const copyText = async (value: string, successMessage: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setMessage(successMessage);
    } catch {
      setError('Unable to copy to clipboard');
    }
  };

  const handleRegenerateKey = async () => {
    if (!token) return;
    setError(null);
    setMessage(null);
    try {
      await apiKeysApi.regenerateMyPublic(token);
      setMessage('Public API key regenerated successfully.');
      await loadData();
    } catch (rotateError) {
      if (rotateError instanceof Error) {
        setError(rotateError.message);
      }
    }
  };

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleCreateUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
    try {
      await usersApi.create(token, form);
      setForm({ name: '', email: '', password: '', role: 'member' });
      await loadData();
    } catch (createError) {
      if (createError instanceof Error) {
        setError(createError.message);
      }
    }
  };

  const handleToggleUser = async (user: BackendUser) => {
    if (!token) return;
    try {
      await usersApi.update(token, user.id, { is_active: !user.is_active });
      await loadData();
    } catch (updateError) {
      if (updateError instanceof Error) {
        setError(updateError.message);
      }
    }
  };

  return (
    <div className="space-y-5">
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}

      <Card
        title="Public API Key"
        description="Client admin can only copy or regenerate the single public key for embedded chat."
      >
        {publicApiKey ? (
          <div className="space-y-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="break-all font-mono text-xs text-slate-800">{publicApiKey.key}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" onClick={() => copyText(publicApiKey.key, 'Public API key copied.')}>
                Copy Key
              </Button>
              <Button variant="secondary" onClick={handleRegenerateKey}>
                Regenerate Key
              </Button>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-slate-800">Embed Script</p>
              <textarea
                className="min-h-[120px] w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-xs"
                value={embedSnippet}
                readOnly
              />
            </div>
            <Button variant="ghost" onClick={() => copyText(embedSnippet, 'Embed script copied.')}>
              Copy Embed Script
            </Button>
          </div>
        ) : (
          <p className="text-sm text-slate-600">Loading API key...</p>
        )}
      </Card>

      <Card title="Create User" description="Create admin/member users inside this client workspace.">
        <form className="grid grid-cols-1 gap-3 md:grid-cols-2" onSubmit={handleCreateUser}>
          <FormField label="Name">
            <Input
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              required
            />
          </FormField>
          <FormField label="Email">
            <Input
              type="email"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              required
            />
          </FormField>
          <FormField label="Password">
            <Input
              type="password"
              value={form.password}
              onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
              required
            />
          </FormField>
          <FormField label="Role">
            <select
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              value={form.role}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, role: event.target.value as 'admin' | 'member' }))
              }
            >
              <option value="member">member</option>
              <option value="admin">admin</option>
            </select>
          </FormField>
          <div className="md:col-span-2">
            <Button type="submit">Create User</Button>
          </div>
        </form>
      </Card>

      <Card title="Users" description="Manage activation state and roles for tenant users.">
        <div className="space-y-2">
          {users.map((user) => (
            <div key={user.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
              <div>
                <p className="text-sm font-medium text-slate-900">
                  {user.name} <span className="text-xs text-slate-500">({user.role})</span>
                </p>
                <p className="text-xs text-slate-600">{user.email}</p>
              </div>
              <Button variant={user.is_active ? 'ghost' : 'secondary'} onClick={() => handleToggleUser(user)}>
                {user.is_active ? 'Disable' : 'Enable'}
              </Button>
            </div>
          ))}
          {users.length === 0 ? <p className="text-sm text-slate-600">No users found.</p> : null}
        </div>
      </Card>

    </div>
  );
};
