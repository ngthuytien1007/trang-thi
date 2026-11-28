export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const body = await request.text();
    const targetUrl = env.VITE_SHEET_API_URL;

    if (!targetUrl) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Missing VITE_SHEET_API_URL in Cloudflare Env' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const res = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body,
    });

    const data = await res.text();
    return new Response(data, {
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
