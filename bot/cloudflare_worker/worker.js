/**
 * Cloudflare Worker — мгновенный 24/7 прокси перед Google Apps Script.
 * Решает проблему HTTP 302 у Apps Script: мгновенно отдаёт Telegram статус 200 OK
 * и в фоне (ctx.waitUntil) пересылает обновление в Code.gs.
 *
 * Переменные окружения (Settings → Variables and Secrets):
 *   APPS_SCRIPT_URL  (обязательно) — URL развёртывания Apps Script (.../exec)
 *   WEBHOOK_SECRET   (опционально) — секрет для заголовка X-Telegram-Bot-Api-Secret-Token
 *   PROXY_SECRET     (опционально) — должен совпадать с PROXY_SECRET в Script Properties Apps Script
 */

export default {
  async fetch(request, env, ctx) {
    if (request.method === 'GET') {
      return new Response(
        JSON.stringify({ ok: true, mode: 'cf-worker-telegram-proxy' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    if (env.WEBHOOK_SECRET) {
      const tokenHeader = request.headers.get('X-Telegram-Bot-Api-Secret-Token');
      if (tokenHeader !== env.WEBHOOK_SECRET) {
        return new Response('Forbidden', { status: 403 });
      }
    }

    if (!env.APPS_SCRIPT_URL || !env.APPS_SCRIPT_URL.startsWith('https://')) {
      return new Response('APPS_SCRIPT_URL is not configured', { status: 500 });
    }

    let bodyText;
    try {
      bodyText = await request.text();
    } catch {
      return new Response('Bad Request', { status: 400 });
    }

    let payloadText = bodyText;
    if (env.PROXY_SECRET) {
      try {
        const parsed = JSON.parse(bodyText);
        parsed._proxy_secret = env.PROXY_SECRET;
        payloadText = JSON.stringify(parsed);
      } catch {
        return new Response('Invalid JSON', { status: 400 });
      }
    }

    ctx.waitUntil(
      fetch(env.APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payloadText,
        redirect: 'follow',
      }).catch(() => undefined)
    );

    return new Response('OK', { status: 200 });
  },
};
