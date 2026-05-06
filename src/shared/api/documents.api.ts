import { request } from './http';
import type { BackendDocument } from '../types/backend';

export const documentsApi = {
  list: (token: string) =>
    request<{ documents: BackendDocument[] }>('/documents', {
      method: 'GET',
      token,
    }),

  createUrl: (
    token: string,
    payload: {
      title: string;
      source_url?: string;
      source_urls?: string[];
    },
  ) =>
    request<{ document: BackendDocument }>('/documents', {
      method: 'POST',
      token,
      body: payload,
    }),

  createFile: (token: string, payload: { title: string; file: File }) => {
    const formData = new FormData();
    formData.append('title', payload.title);
    formData.append('file', payload.file);

    return request<{ document: BackendDocument }>('/documents', {
      method: 'POST',
      token,
      body: formData,
    });
  },

  remove: (token: string, id: string) =>
    request<{ message: string }>(`/documents/${id}`, {
      method: 'DELETE',
      token,
    }),
};
