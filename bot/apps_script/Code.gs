/**
 * Google Apps Script — мгновенный 24/7 обработчик для Telegram-бота @iloyou723_bot
 * (работает в связке с Cloudflare Worker, который отдаёт Telegram статус 200 OK).
 *
 * Как обновить:
 * 1. Замените весь код в Code.gs на этот файл (Ctrl+A, Ctrl+V, Ctrl+S).
 * 2. Вверху выберите функцию `disableMinuteTrigger` и нажмите Run (чтобы отключить старый минутный триггер).
 * 3. Нажмите Deploy → Manage deployments → карандаш (Edit) → Version: New version → Deploy.
 *    (URL останется прежним!)
 */

const SHEET_NAME = 'Задача 2';
const HEADERS = ['Дата и время (МСК)', 'Email', 'Telegram ID', 'Username / Имя'];
const EMAIL_RE = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;
const MAX_EMAIL_LENGTH = 254;
const MAX_LOCAL_LENGTH = 64;
const DEDUP_TTL_SECONDS = 3600;

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function normalizeEmail(rawText) {
  if (!rawText) return null;
  const candidate = String(rawText).trim();
  if (!candidate || candidate.length > MAX_EMAIL_LENGTH) return null;
  if (/\s/.test(candidate)) return null;
  const parts = candidate.split('@');
  if (parts.length !== 2 || !parts[0] || parts[0].length > MAX_LOCAL_LENGTH) return null;
  if (!EMAIL_RE.test(candidate)) return null;
  return candidate.toLowerCase();
}

function appendEmailRow(email, userId, userDisplay) {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  const timestamp = Utilities.formatDate(new Date(), 'Europe/Moscow', 'yyyy-MM-dd HH:mm:ss');
  sheet.appendRow([timestamp, email, String(userId || ''), String(userDisplay || '')]);
  return timestamp;
}

function sendTelegramMessage(chatId, text) {
  const token = (PropertiesService.getScriptProperties().getProperty('TELEGRAM_BOT_TOKEN') || '').trim();
  if (!token || !chatId) return;
  UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({
      chat_id: chatId,
      text: text
    }),
    muteHttpExceptions: true
  });
}

function formatTelegramUser(from) {
  if (!from) return 'неизвестный пользователь';
  if (from.username) return '@' + from.username;
  const fullName = [from.first_name, from.last_name].filter(Boolean).join(' ');
  return fullName || ('id:' + String(from.id || ''));
}

function isDuplicateUpdate(updateId) {
  if (typeof updateId !== 'number') return false;
  const cache = CacheService.getScriptCache();
  const key = 'tg_upd_' + String(updateId);
  if (cache.get(key)) return true;
  cache.put(key, '1', DEDUP_TTL_SECONDS);
  return false;
}

function handleTelegramUpdate(update) {
  if (isDuplicateUpdate(update.update_id)) return;

  const msg = update.message || update.edited_message;
  if (!msg || !msg.chat) return;

  const chatId = msg.chat.id;
  const text = typeof msg.text === 'string' ? msg.text.trim() : null;

  if (text === null) {
    sendTelegramMessage(
      chatId,
      'Не удалось прочитать email: получено не текстовое сообщение. Отправьте адрес текстом, например: ivan.petrov@example.com.'
    );
    return;
  }

  if (text.startsWith('/start') || text.startsWith('/help')) {
    sendTelegramMessage(
      chatId,
      'Отправьте ваш email одним сообщением — я сохраню его в Google Таблицу на лист «' + SHEET_NAME + '».\n\nПример: ivan.petrov@example.com'
    );
    return;
  }

  const email = normalizeEmail(text);
  if (!email) {
    sendTelegramMessage(
      chatId,
      'Не удалось распознать email: адрес не соответствует формату или содержит лишний текст. Отправьте только email, например: ivan.petrov@example.com.'
    );
    return;
  }

  const userId = msg.from ? msg.from.id : '';
  const userDisplay = formatTelegramUser(msg.from);
  const timestamp = appendEmailRow(email, userId, userDisplay);
  sendTelegramMessage(
    chatId,
    'Готово: адрес ' + email + ' сохранён на лист «' + SHEET_NAME + '» (' + timestamp + ' МСК).'
  );
}

/**
 * Запустите ОДИН раз, чтобы отключить старый минутный триггер (больше не нужен с Cloudflare Worker).
 */
function disableMinuteTrigger() {
  const triggers = ScriptApp.getProjectTriggers();
  let removed = 0;
  for (let i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'pollTelegramUpdates') {
      ScriptApp.deleteTrigger(triggers[i]);
      removed += 1;
    }
  }
  Logger.log('Удалено старых триггеров: ' + removed);
}

function doGet() {
  return jsonResponse({ ok: true, mode: 'instant-cf-proxy', sheet: SHEET_NAME });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(rawBody);
    const props = PropertiesService.getScriptProperties();

    // 1. Обновление Telegram (через Cloudflare Worker proxy)
    if (data && (data.update_id !== undefined || data.message || data.edited_message)) {
      const expectedProxySecret = props.getProperty('PROXY_SECRET');
      if (expectedProxySecret && data._proxy_secret !== expectedProxySecret) {
        return jsonResponse({ ok: false, error: 'Неверный PROXY_SECRET.' });
      }
      handleTelegramUpdate(data);
      return jsonResponse({ ok: true });
    }

    // 2. Прямой JSON-запрос (совместимость с Python-ботом и smoke-тестами)
    const expectedSecret = props.getProperty('WEBHOOK_SECRET');
    if (expectedSecret && data.secret !== expectedSecret) {
      return jsonResponse({ ok: false, error: 'Неверный секретный ключ WEBHOOK_SECRET.' });
    }

    const email = normalizeEmail(data.email);
    if (!email) {
      return jsonResponse({ ok: false, error: 'Некорректный формат email.' });
    }

    const timestamp = appendEmailRow(email, data.user_id, data.user_display);
    return jsonResponse({ ok: true, timestamp: timestamp, email: email, sheet: SHEET_NAME });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {
      // Lock might not have been acquired if waitLock failed.
    }
  }
}
