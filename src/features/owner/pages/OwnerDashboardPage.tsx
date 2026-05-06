import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { billingApi, clientsApi } from '../../../shared/api';
import { useAuth } from '../../../app/providers/AuthProvider';
import type { BackendClient, BackendCurrentCycleBill } from '../../../shared/types/backend';
import { Button, Card, FormField, Input } from '../../../shared/ui';

export const OwnerDashboardPage = () => {
  const { token } = useAuth();
  const [clients, setClients] = useState<BackendClient[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [selectedBill, setSelectedBill] = useState<BackendCurrentCycleBill | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    company_name: '',
    client_email: '',
    admin_name: '',
    admin_email: '',
    admin_password: '',
  });

  const fetchClients = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const response = await clientsApi.list(token);
      setClients(response.clients);
      if (!selectedClientId && response.clients[0]) {
        setSelectedClientId(response.clients[0].id);
      }
    } catch (fetchError) {
      if (fetchError instanceof Error) {
        setError(fetchError.message);
      } else {
        setError('Failed to fetch clients');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchSelectedClientBill = async () => {
    if (!token || !selectedClientId) return;
    try {
      const result = await billingApi.currentCycle(token, selectedClientId);
      setSelectedBill(result.bill);
    } catch (billError) {
      if (billError instanceof Error) {
        setError(billError.message);
      }
    }
  };

  useEffect(() => {
    void fetchClients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    void fetchSelectedClientBill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClientId, token]);

  const handleCreateClient = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;

    setError(null);
    try {
      await clientsApi.create(token, form);
      setForm({
        company_name: '',
        client_email: '',
        admin_name: '',
        admin_email: '',
        admin_password: '',
      });
      await fetchClients();
    } catch (createError) {
      if (createError instanceof Error) {
        setError(createError.message);
      } else {
        setError('Failed to create client');
      }
    }
  };

  return (
    <div className="space-y-5">
      <Card title="Create Client" description="Owner-only tenant onboarding with initial admin user provisioning.">
        <form className="grid grid-cols-1 gap-3 md:grid-cols-2" onSubmit={handleCreateClient}>
          <FormField label="Company Name">
            <Input
              value={form.company_name}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, company_name: event.target.value }))
              }
              required
            />
          </FormField>
          <FormField label="Client Email">
            <Input
              type="email"
              value={form.client_email}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, client_email: event.target.value }))
              }
              required
            />
          </FormField>
          <FormField label="Admin Name">
            <Input
              value={form.admin_name}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, admin_name: event.target.value }))
              }
              required
            />
          </FormField>
          <FormField label="Admin Email">
            <Input
              type="email"
              value={form.admin_email}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, admin_email: event.target.value }))
              }
              required
            />
          </FormField>
          <FormField label="Admin Password">
            <Input
              type="password"
              value={form.admin_password}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, admin_password: event.target.value }))
              }
              required
            />
          </FormField>
          <div className="md:col-span-2">
            <Button type="submit">Create Client</Button>
          </div>
        </form>
      </Card>

      <Card title="Clients" description="All tenant workspaces created by the SaaS owner.">
        <div className="mb-3">
          <Link to="/owner/clients">
            <Button variant="secondary">Open Client Management View</Button>
          </Link>
        </div>
        {loading ? <p className="text-sm text-slate-600">Loading clients...</p> : null}
        {error ? <p className="text-sm text-rose-600">{error}</p> : null}
        <div className="space-y-2">
          {clients.map((client) => (
            <div key={client.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-sm font-medium text-slate-900">{client.name}</p>
              <p className="text-xs text-slate-600">{client.email}</p>
              <p className="text-xs text-slate-500">Status: {client.is_active ? 'active' : 'inactive'}</p>
            </div>
          ))}
          {!loading && clients.length === 0 ? (
            <p className="text-sm text-slate-600">No clients created yet.</p>
          ) : null}
        </div>
      </Card>

      <Card title="Client Billing Snapshot" description="Owner visibility into client plan + overage totals.">
        <div className="mb-3 flex items-center gap-2">
          <select
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
            value={selectedClientId}
            onChange={(event) => setSelectedClientId(event.target.value)}
          >
            <option value="">Select client</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
          <Button onClick={fetchSelectedClientBill}>Refresh</Button>
        </div>
        {selectedBill ? (
          <div className="space-y-1 text-sm text-slate-700">
            <p>
              <span className="font-medium">Plan:</span> {selectedBill.plan_code ?? 'N/A'}
            </p>
            <p>
              <span className="font-medium">Requests:</span> {selectedBill.usage.total_requests}
            </p>
            <p>
              <span className="font-medium">Total:</span> ${(selectedBill.total_amount_cents / 100).toFixed(2)}
            </p>
          </div>
        ) : (
          <p className="text-sm text-slate-600">Select a client to view billing.</p>
        )}
      </Card>
    </div>
  );
};
