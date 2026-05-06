import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { useAuth } from '../../../app/providers/AuthProvider';
import { env } from '../../../shared/config/env';
import { apiKeysApi, billingApi, clientsApi, usersApi } from '../../../shared/api';
import type { BackendApiKey, BackendClient, BackendCurrentCycleBill, BackendUsageSummary, BackendUser } from '../../../shared/types/backend';
import { Button, Card } from '../../../shared/ui';

type TabKey = 'details' | 'tokens' | 'team' | 'billing';

export const OwnerClientManagementPage = () => {
  const { token } = useAuth();
  const { clientId } = useParams();

  const [clients, setClients] = useState<BackendClient[]>([]);
  const [apiKeys, setApiKeys] = useState<BackendApiKey[]>([]);
  const [users, setUsers] = useState<BackendUser[]>([]);
  const [usage, setUsage] = useState<BackendUsageSummary | null>(null);
  const [bill, setBill] = useState<BackendCurrentCycleBill | null>(null);
  const [allowedOriginsText, setAllowedOriginsText] = useState('');
  const [embedSnippet, setEmbedSnippet] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [isClientActive, setIsClientActive] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('details');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const selectedClient = useMemo(() => {
    if (clientId) {
      return clients.find((client) => client.id === clientId) ?? null;
    }
    return clients[0] ?? null;
  }, [clientId, clients]);

  const selectedClientId = selectedClient?.id ?? '';

  const loadClients = async () => {
    if (!token) return;
    const response = await clientsApi.list(token);
    setClients(response.clients);
  };

  const loadSelectedClientData = async () => {
    if (!token || !selectedClientId) return;

    const [keysRes, usersRes, usageRes, billRes, embedConfigRes] = await Promise.all([
      apiKeysApi.list(token, selectedClientId),
      usersApi.list(token, selectedClientId),
      billingApi.usageSummary(token, 30, selectedClientId),
      billingApi.currentCycle(token, selectedClientId),
      clientsApi.embedConfig(token, selectedClientId),
    ]);

    setApiKeys(keysRes.apiKeys);
    setUsers(usersRes.users);
    setUsage(usageRes.usage);
    setBill(billRes.bill);
    setAllowedOriginsText(embedConfigRes.allowed_origins.join('\n'));
    setIsClientActive(Boolean(selectedClient?.is_active ?? true));

    const publishableKey = keysRes.apiKeys.find((item) => item.key_type === 'publishable')?.key ?? 'pk_replace_me';
    const publishableKeyExpiry = keysRes.apiKeys[0]?.expires_at ? keysRes.apiKeys[0].expires_at.slice(0, 16) : '';
    setValidUntil(publishableKeyExpiry);
    setEmbedSnippet(
      `<script src="${env.apiBaseUrl}/embed-sdk/widget.js"></script>
<script>
window.RagSasChat.init({
  apiKey: "${publishableKey}",
  baseUrl: "${env.apiBaseUrl}",
  title: "Support"
});
</script>`,
    );

  };

  useEffect(() => {
    const run = async () => {
      if (!token) return;
      setError(null);
      setLoading(true);
      try {
        await loadClients();
      } catch (loadError) {
        if (loadError instanceof Error) {
          setError(loadError.message);
        } else {
          setError('Failed to load clients');
        }
      } finally {
        setLoading(false);
      }
    };

    void run();
  }, [token]);

  useEffect(() => {
    const run = async () => {
      if (!selectedClientId) return;
      setError(null);
      setLoading(true);
      try {
        await loadSelectedClientData();
      } catch (loadError) {
        if (loadError instanceof Error) {
          setError(loadError.message);
        } else {
          setError('Failed to load client details');
        }
      } finally {
        setLoading(false);
      }
    };

    void run();
  }, [selectedClientId, token]);

  const handleRegenerateKey = async () => {
    if (!token || !selectedClientId) return;
    try {
      const current = apiKeys[0];
      if (!current) {
        await apiKeysApi.create(token, selectedClientId, 'publishable');
      } else {
        await apiKeysApi.rotate(token, current.id);
      }
      await loadSelectedClientData();
    } catch (createError) {
      if (createError instanceof Error) setError(createError.message);
    }
  };

  const handleSaveValidity = async () => {
    if (!token || !selectedClientId) return;
    try {
      await clientsApi.updateClientValidity(token, selectedClientId, {
        is_active: isClientActive,
        key_expires_at: validUntil ? new Date(validUntil).toISOString() : null,
      });
      await loadSelectedClientData();
    } catch (saveError) {
      if (saveError instanceof Error) setError(saveError.message);
    }
  };

  const handleSaveOrigins = async () => {
    if (!token || !selectedClientId) return;
    try {
      const allowedOrigins = allowedOriginsText
        .split('\n')
        .map((origin) => origin.trim())
        .filter((origin) => origin.length > 0);
      await clientsApi.updateWidgetConfig(token, {
        client_id: selectedClientId,
        allowed_origins: allowedOrigins,
        widget_settings: {},
      });
      await loadSelectedClientData();
    } catch (saveError) {
      if (saveError instanceof Error) setError(saveError.message);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[300px_1fr]">
      <Card title="Clients" description="Owner-only client list. Select a client to manage details and security controls.">
        {loading && clients.length === 0 ? <p className="text-sm text-slate-600">Loading clients...</p> : null}
        <div className="space-y-2">
          {clients.map((client) => {
            const isSelected = client.id === selectedClientId;
            return (
              <Link
                key={client.id}
                to={`/owner/clients/${client.id}`}
                className={`block rounded-lg border p-3 ${isSelected ? 'border-brand-300 bg-brand-50' : 'border-slate-200 bg-slate-50'}`}
              >
                <p className="text-sm font-medium text-slate-900">{client.name}</p>
                <p className="text-xs text-slate-600">{client.email}</p>
                <p className="text-xs text-slate-500">Status: {client.is_active ? 'active' : 'inactive'}</p>
              </Link>
            );
          })}
          {!loading && clients.length === 0 ? <p className="text-sm text-slate-600">No clients found.</p> : null}
        </div>
      </Card>

      <div className="space-y-4">
        {error ? <p className="text-sm text-rose-600">{error}</p> : null}
        {!selectedClient ? <Card title="Client Details"><p className="text-sm text-slate-600">Select a client to view details.</p></Card> : null}
        {selectedClient ? (
          <>
            <Card
              title={`${selectedClient.name} Management`}
              description="Tabs include client details, tokens, team members, and billing usage."
            >
              <div className="flex flex-wrap gap-2">
                <Button variant={activeTab === 'details' ? 'secondary' : 'ghost'} onClick={() => setActiveTab('details')}>Details</Button>
                <Button variant={activeTab === 'tokens' ? 'secondary' : 'ghost'} onClick={() => setActiveTab('tokens')}>Tokens</Button>
                <Button variant={activeTab === 'team' ? 'secondary' : 'ghost'} onClick={() => setActiveTab('team')}>Team</Button>
                <Button variant={activeTab === 'billing' ? 'secondary' : 'ghost'} onClick={() => setActiveTab('billing')}>Billing</Button>
              </div>
            </Card>

            {activeTab === 'details' ? (
              <Card title="Client Details" description="Workspace identity and embed-origin restrictions.">
                <div className="space-y-1 text-sm text-slate-700">
                  <p><span className="font-medium">Client ID:</span> {selectedClient.id}</p>
                  <p><span className="font-medium">Email:</span> {selectedClient.email}</p>
                  <p><span className="font-medium">Status:</span> {selectedClient.is_active ? 'active' : 'inactive'}</p>
                  <p><span className="font-medium">Created:</span> {new Date(selectedClient.created_at).toLocaleString()}</p>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <label className="flex items-center gap-2 text-sm text-slate-800">
                    <input
                      type="checkbox"
                      checked={isClientActive}
                      onChange={(event) => setIsClientActive(event.target.checked)}
                    />
                    Client Active
                  </label>
                  <div>
                    <label className="text-sm font-medium text-slate-800">Valid Until (Public Key)</label>
                    <input
                      className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                      type="datetime-local"
                      value={validUntil}
                      onChange={(event) => setValidUntil(event.target.value)}
                    />
                  </div>
                </div>
                <div className="mt-3">
                  <Button onClick={handleSaveValidity}>Save Client Validity</Button>
                </div>
                <div className="mt-4">
                  <label className="text-sm font-medium text-slate-800">Allowed Origins (one per line)</label>
                  <textarea
                    className="mt-2 min-h-[120px] w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
                    value={allowedOriginsText}
                    onChange={(event) => setAllowedOriginsText(event.target.value)}
                  />
                </div>
                <div className="mt-3"><Button onClick={handleSaveOrigins}>Save Origin Policy</Button></div>
                <div className="mt-4">
                  <label className="text-sm font-medium text-slate-800">Embed Snippet</label>
                  <textarea className="mt-2 min-h-[120px] w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-xs" value={embedSnippet} readOnly />
                </div>
              </Card>
            ) : null}

            {activeTab === 'tokens' ? (
              <Card title="Tokens" description="Single public API key per client. Regenerate updates the same key record.">
                <div className="mb-3 flex items-center gap-2">
                  <Button onClick={handleRegenerateKey}>Regenerate Public Token</Button>
                </div>
                <div className="space-y-2">
                  {apiKeys.map((key) => (
                    <div key={key.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                      <div className="flex-1">
                        <p className="max-w-md truncate text-xs text-slate-800">{key.key}</p>
                        <p className="text-xs text-slate-500">
                          {key.key_type} • {key.is_active ? 'active' : 'inactive'} • expires:{' '}
                          {key.expires_at ? new Date(key.expires_at).toLocaleString() : 'no expiry'}
                        </p>
                      </div>
                    </div>
                  ))}
                  {apiKeys.length === 0 ? <p className="text-sm text-slate-600">No tokens available for this client.</p> : null}
                </div>
              </Card>
            ) : null}

            {activeTab === 'team' ? (
              <Card title="Client Team" description="Users mapped to this tenant.">
                <div className="space-y-2">
                  {users.map((user) => (
                    <div key={user.id} className="rounded-lg border border-slate-200 p-3">
                      <p className="text-sm font-medium text-slate-900">{user.name} <span className="text-xs text-slate-500">({user.role})</span></p>
                      <p className="text-xs text-slate-600">{user.email}</p>
                      <p className="text-xs text-slate-500">Status: {user.is_active ? 'active' : 'inactive'}</p>
                    </div>
                  ))}
                  {users.length === 0 ? <p className="text-sm text-slate-600">No users found for this client.</p> : null}
                </div>
              </Card>
            ) : null}

            {activeTab === 'billing' ? (
              <Card title="Billing Snapshot" description="Usage and current-cycle totals for this selected client.">
                {usage && bill ? (
                  <div className="space-y-2 text-sm text-slate-700">
                    <p><span className="font-medium">Plan:</span> {bill.plan_code ?? 'N/A'}</p>
                    <p><span className="font-medium">Requests (30d):</span> {usage.total_requests}</p>
                    <p><span className="font-medium">Input tokens:</span> {usage.total_input_tokens}</p>
                    <p><span className="font-medium">Output tokens:</span> {usage.total_output_tokens}</p>
                    <p><span className="font-medium">Total:</span> ${(bill.total_amount_cents / 100).toFixed(2)}</p>
                  </div>
                ) : (
                  <p className="text-sm text-slate-600">Billing data is loading...</p>
                )}
              </Card>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
};
