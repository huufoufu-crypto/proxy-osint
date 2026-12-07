export async function tgApi(botToken, method, payload = {}) {
  const url = `https://api.telegram.org/bot${botToken}/${method}`;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10_000),
      });
      const data = await res.json().catch(() => null);
      if (data && typeof data === "object") return data;
      return { ok: false, description: `Telegram HTTP ${res.status}` };
    } catch (err) {
      if (attempt === 0) continue;
      return { ok: false, description: err?.message || "Telegram API network error" };
    }
  }
  return { ok: false, description: "Telegram API retry exhausted" };
}

export async function tgSendMessage(botToken, chatId, htmlText, options = {}) {
  const safeHtml = htmlText.length > 4090 ? `${htmlText.slice(0, 4050)}\n<i>...(truncated)</i>` : htmlText;
  const body = {
    chat_id: chatId,
    text: safeHtml,
    parse_mode: "HTML",
    disable_web_page_preview: options.disablePreview ?? true,
  };
  if (options.replyToMessageId) {
    body.reply_to_message_id = options.replyToMessageId;
    body.allow_sending_without_reply = true;
  }
  if (options.replyMarkup) body.reply_markup = options.replyMarkup;
  if (options.effectId) body.message_effect_id = options.effectId;

  let res = await tgApi(botToken, "sendMessage", body);
  if (!res.ok && body.message_effect_id) {
    delete body.message_effect_id;
    res = await tgApi(botToken, "sendMessage", body);
  }
  if (!res.ok && res.description && /parse entities/i.test(res.description)) {
    const plain = safeHtml.replace(/<[^>]+>/g, "");
    res = await tgApi(botToken, "sendMessage", {
      chat_id: chatId,
      text: plain,
      reply_to_message_id: options.replyToMessageId,
      allow_sending_without_reply: true,
      reply_markup: options.replyMarkup,
    });
  }
  return res;
}

export async function tgSendPhotoBuffer(botToken, chatId, buffer, filename, mimeType, captionHtml, options = {}) {
  const safeCaption = captionHtml.length > 1020 ? `${captionHtml.slice(0, 990)}...` : captionHtml;

  const attemptSend = async (withEffect) => {
    try {
      const form = new FormData();
      form.append("chat_id", String(chatId));
      form.append("photo", new Blob([new Uint8Array(buffer)], { type: mimeType }), filename);
      form.append("caption", safeCaption);
      form.append("parse_mode", "HTML");
      if (options.replyToMessageId) {
        form.append("reply_to_message_id", String(options.replyToMessageId));
        form.append("allow_sending_without_reply", "true");
      }
      if (options.replyMarkup) form.append("reply_markup", JSON.stringify(options.replyMarkup));
      if (withEffect && options.effectId) form.append("message_effect_id", options.effectId);

      const res = await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
        method: "POST",
        body: form,
        signal: AbortSignal.timeout(12_000),
      });
      return await res.json().catch(() => ({ ok: false }));
    } catch {
      return { ok: false, description: "Photo upload timed out" };
    }
  };

  let res = await attemptSend(Boolean(options.effectId));
  if (!res.ok && options.effectId) res = await attemptSend(false);
  return res;
}

export async function downloadImageSafe(url, referer) {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        ...(referer ? { Referer: referer } : {}),
      },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const ct = String(res.headers.get("content-type") || "image/jpeg");
    if (!ct.startsWith("image/")) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength < 100 || buf.byteLength > 8 * 1024 * 1024) return null;
    return { buffer: buf, contentType: ct };
  } catch {
    return null;
  }
}

export async function tgReact(botToken, chatId, messageId, emoji) {
  await tgApi(botToken, "setMessageReaction", {
    chat_id: chatId,
    message_id: messageId,
    reaction: [{ type: "emoji", emoji }],
    is_big: false,
  }).catch(() => {});
}
