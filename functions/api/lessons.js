export async function onRequestGet(context) {
  const { env } = context;
  const targetUrl = env.VITE_SHEET_API_URL;

  if (!targetUrl) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Missing VITE_SHEET_API_URL' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const sep = targetUrl.includes('?') ? '&' : '?';
    const res = await fetch(`${targetUrl}${sep}action=getLessons`, {
      method: 'GET',
    });
    const text = await res.text();
    return new Response(text, {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: String(err) }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
