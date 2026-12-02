import { publicClinicInformation } from '../data/clinic.ts';

export const clinicInformationTool = {
  name: 'get_clinic_information',
  description: 'Consulta endereço, horários, canais oficiais de contato e páginas de tratamentos da UnoVitta.',
  inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  execute: () => structuredClone(publicClinicInformation),
  annotations: { readOnlyHint: true },
};

interface ModelContext {
  registerTool(tool: typeof clinicInformationTool, options: { signal: AbortSignal }): void | Promise<void>;
}

// Site-wide read-only tool: no form access, navigation, storage or network effects.
export function registerClinicTool(
  context: ModelContext | undefined,
): () => void {
  if (!context?.registerTool) return () => {};
  const controller = new AbortController();
  try {
    void Promise.resolve(context.registerTool(clinicInformationTool, { signal: controller.signal }))
      .catch(() => controller.abort());
  } catch {
    controller.abort();
  }
  return () => controller.abort();
}

export function initializeAgentTools(): void {
  // Support current document API and browsers with the earlier navigator API.
  const context = (document as Document & { modelContext?: ModelContext }).modelContext
    ?? (navigator as Navigator & { modelContext?: ModelContext }).modelContext;
  const cleanup = registerClinicTool(context);
  window.addEventListener('pagehide', (event) => { if (!event.persisted) cleanup(); }, { once: true });
}
