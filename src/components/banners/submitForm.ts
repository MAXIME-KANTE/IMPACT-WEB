export async function submitForm(data: Record<string, string>) {
  let response: Response;
  try {
    response = await fetch('/api/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  } catch {
    throw new Error('Connexion impossible. Veuillez réessayer.');
  }

  const result = await response.json().catch(() => null) as { ok?: boolean; error?: string } | null;
  if (!response.ok || result?.ok !== true) {
    throw new Error(result?.error || 'L’envoi est momentanément indisponible. Veuillez réessayer.');
  }
}
