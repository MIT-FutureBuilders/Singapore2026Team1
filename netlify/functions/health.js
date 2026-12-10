// Netlify Function placeholder for future secure API integrations.
// Never put Supabase secret/service-role keys in frontend code.
export async function handler() {
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    body: JSON.stringify({ ok: true })
  };
}
