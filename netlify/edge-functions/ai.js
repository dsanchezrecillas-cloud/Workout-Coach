// Streaming-Proxy zur Anthropic-API als Edge Function.
// Normale Netlify Functions brechen nach 10 s ab; längere Generierungen
// (Workouts, Pläne) liefen deshalb in Zeitüberschreitungen. Edge Functions
// müssen nur innerhalb von 40 s anfangen zu antworten, der Stream läuft dann
// so lange, wie die API braucht.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, x-api-key',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export default async (req) => {
  if (req.method === 'OPTIONS') return new Response('', { status: 204, headers: CORS });
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: CORS });
  const key = req.headers.get('x-api-key');
  if (!key) return Response.json({ error: { message: 'No API key' } }, { status: 401, headers: CORS });
  let body;
  try { body = await req.json(); } catch { return Response.json({ error: { message: 'Bad JSON' } }, { status: 400, headers: CORS }); }
  body.stream = true;
  const upstream = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify(body),
  });
  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      ...CORS,
      'content-type': upstream.headers.get('content-type') || 'text/event-stream',
      'cache-control': 'no-cache',
    },
  });
};

export const config = { path: '/api/ai' };
