import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { clientsApi } from '../../../shared/api';
import { Button, Card, FormField, Input } from '../../../shared/ui';

export const SettingsPage = () => {
  const { token, user } = useAuth();
  const [clientInfo, setClientInfo] = useState<{ id: string; name: string; email: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [llmForm, setLlmForm] = useState({
    llm_provider: 'openai' as 'openai' | 'huggingface' | 'ollama',
    llm_model: '',
    llm_api_key: '',
  });

  useEffect(() => {
    const loadClient = async () => {
      if (!token) return;
      try {
        const response = await clientsApi.me(token);
        setClientInfo(response.client);
      } catch (loadError) {
        if (loadError instanceof Error) {
          setError(loadError.message);
        }
      }
    };
    void loadClient();
  }, [token]);

  const handleSaveLlmConfig = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
    setError(null);
    setMessage(null);
    try {
      await clientsApi.updateLlmConfig(token, llmForm);
      setMessage('LLM config updated successfully.');
    } catch (saveError) {
      if (saveError instanceof Error) {
        setError(saveError.message);
      }
    }
  };

  return (
    <div className="space-y-5">
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}

      <Card title="Workspace Info" description="Current tenant/workspace details derived from your auth context.">
        {clientInfo ? (
          <div className="space-y-1 text-sm text-slate-700">
            <p>
              <span className="font-medium">Name:</span> {clientInfo.name}
            </p>
            <p>
              <span className="font-medium">Email:</span> {clientInfo.email}
            </p>
            <p>
              <span className="font-medium">Client ID:</span> {clientInfo.id}
            </p>
            <p>
              <span className="font-medium">Role:</span> {user?.role}
            </p>
          </div>
        ) : (
          <p className="text-sm text-slate-600">Loading workspace info...</p>
        )}
      </Card>

      {user?.role === 'admin' ? (
        <>
          <Card title="LLM Configuration" description="Admin-only model/provider configuration for tenant chat generation.">
            <form className="grid grid-cols-1 gap-3 md:grid-cols-2" onSubmit={handleSaveLlmConfig}>
              <FormField label="Provider">
                <select
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  value={llmForm.llm_provider}
                  onChange={(event) =>
                    setLlmForm((prev) => ({
                      ...prev,
                      llm_provider: event.target.value as 'openai' | 'huggingface' | 'ollama',
                    }))
                  }
                >
                  <option value="openai">openai</option>
                  <option value="huggingface">huggingface</option>
                  <option value="ollama">ollama</option>
                </select>
              </FormField>
              <FormField label="Model">
                <Input
                  value={llmForm.llm_model}
                  onChange={(event) => setLlmForm((prev) => ({ ...prev, llm_model: event.target.value }))}
                  required
                />
              </FormField>
              <div className="md:col-span-2">
                <FormField label="API Key">
                  <Input
                    type="password"
                    value={llmForm.llm_api_key}
                    onChange={(event) =>
                      setLlmForm((prev) => ({ ...prev, llm_api_key: event.target.value }))
                    }
                    required
                  />
                </FormField>
              </div>
              <div className="md:col-span-2">
                <Button type="submit">Save LLM Config</Button>
              </div>
            </form>
          </Card>

        </>
      ) : null}
    </div>
  );
};
