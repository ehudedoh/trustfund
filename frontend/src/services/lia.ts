import { apiRequest } from './api';
import { syncerDepuisApi } from './sync';

/** Relit le dossier après l'analyse Gemini Lia (score réel, pas un saisi). */
export async function rafraichirLia(dossierId?: string): Promise<void> {
  if (dossierId) {
    await apiRequest(`/api/v1/dossiers/${dossierId}`);
  }
  await syncerDepuisApi();
}

export async function analyserPreuve(proofId: string): Promise<void> {
  await apiRequest(`/api/v1/lia/proofs/${proofId}/analyze`, { method: 'POST' });
  await syncerDepuisApi();
}

export async function parlerALia(message: string, projectId?: string) {
  return apiRequest<Record<string, unknown>>('/api/v1/lia/chat', {
    method: 'POST',
    body: JSON.stringify({ message, project_id: projectId }),
  });
}
