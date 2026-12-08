import {
  API_BASE_URL,
  TELEGRAM_BOT_COMMANDS,
  TG_EFFECT_FIRE,
  TG_EFFECT_THUMBS_UP,
  callBackendPath,
  callBackendUserApi,
  isValidTelegramToken,
  maskBotToken,
} from "./config.mjs";
import {
  buildStartMessage,
  escapeAttr,
  escapeHtml,
  formatBankHtml,
  formatCryptoHtml,
  formatCurrencyHtml,
  formatDevHtml,
  formatDictHtml,
  formatDirectoryDossierHtml,
  formatDnsHtml,
  formatEmailCheckHtml,
  formatErrorMessage,
  formatGithubHtml,
  formatGstHtml,
  formatIfscHtml,
  formatInstaCaptionAndFollowup,
  formatIpInfoHtml,
  formatLangHtml,
  formatMarketHtml,
  formatMediaDownloadHtml,
  formatNewsHtml,
  formatOsintHtml,
  formatPincodeHtml,
  formatPkgHtml,
  formatPlaystoreHtml,
  formatRcHtml,
  formatReconHtml,
  formatSnapchatHtml,
  formatSslHtml,
  formatSubdomainsHtml,
  formatTranslateHtml,
  formatUsernameHtml,
  formatVoterRecordHtml,
  formatWeatherHtml,
  formatWebMetaHtml,
  formatWhoisHtml,
  formatWikiHtml,
  formatYoutubeHtml,
  parseVehicleIdentifier,
  truncateSafe,
} from "./formatters.mjs";
import { downloadImageSafe, tgApi, tgReact, tgSendMessage, tgSendPhotoBuffer } from "./telegramApi.mjs";


// ✅ AUTO DELETE HELPER
async function sendAndAutoDelete(botToken, chatId, text, options = {}) {
  const res = await tgSendMessage(botToken, chatId, text, options);
  if (res && res.ok && res.result && res.result.message_id) {
    setTimeout(async () => {
      try { await tgApi(botToken, "deleteMessage", { chat_id: chatId, message_id: res.result.message_id }); } catch(e) {}
      if (options.replyToMessageId) {
        try { await tgApi(botToken, "deleteMessage", { chat_id: chatId, message_id: options.replyToMessageId }); } catch(e) {}
      }
    }, 13000);
  }
  return res;
}

async function sendPhotoAndAutoDelete(botToken, chatId, buffer, filename, contentType, caption, options = {}) {
  const res = await tgSendPhotoBuffer(botToken, chatId, buffer, filename, contentType, caption, options);
  if (res && res.ok && res.result && res.result.message_id) {
    setTimeout(async () => {
      try { await tgApi(botToken, "deleteMessage", { chat_id: chatId, message_id: res.result.message_id }); } catch(e) {}
      if (options.replyToMessageId) {
        try { await tgApi(botToken, "deleteMessage", { chat_id: chatId, message_id: options.replyToMessageId }); } catch(e) {}
      }
    }, 13000);
  }
  return res;
}

const botProfiles = new Map();
// FIXED_OK_SUCCESS
const pendingVoterByChatUser = new Map();
const processedUpdateIds = new Map();

function pruneMaps() {
  const now = Date.now();
  for (const [k, v] of pendingVoterByChatUser.entries()) {
    if (v.expiresAt <= now) pendingVoterByChatUser.delete(k);
  }
  for (const [k, ts] of processedUpdateIds.entries()) {
    if (now - ts > 10 * 60_000) processedUpdateIds.delete(k);
  }
}

async function runApiCommand(type, term, extraParams = {}) {
  const r = await callBackendUserApi(type, term, extraParams);
  if ((r.ok || r.success) && r.data !== undefined) {
    return { success: true, status: "ok", cached: Boolean(r.cached), executionTimeMs: r.executionTimeMs || 0, data: r.data };
  }
  if ((r.ok || r.success) && Array.isArray(r.results)) {
    return { success: true, status: "ok", cached: Boolean(r.cached), executionTimeMs: r.executionTimeMs || 0, results: r.results };
  }
  return {
    success: false,
    status: r.status || (r.httpStatus === 428 ? "captcha_required" : "error"),
    executionTimeMs: r.executionTimeMs || 0,
    error: r.error || "Lookup failed",
    data: r.data,
  };
}

async function runSmartDev(arg) {
  const trimmed = arg.trim();
  if (/^(npm|pypi|crate):/i.test(trimmed)) {
    return runApiCommand("pkg", trimmed);
  }
  // Try /user?type=dev first; if upstream returns Unknown command "/dev", route to github vs pkg
  const direct = await runApiCommand("dev", trimmed);
  if (direct.success || !/Unknown command/i.test(direct.error || "")) return direct;
  if (trimmed.includes("/")) return runApiCommand("github", trimmed);
  const gh = await runApiCommand("github", trimmed);
  if (gh.success) return gh;
  return runApiCommand("pkg", trimmed);
}

async function runSmartMarket(arg) {
  const trimmed = (arg || "top").trim();
  if (/\bto\b/i.test(trimmed) || /^\d+(?:\.\d+)?\s*[A-Za-z]{3}$/i.test(trimmed)) {
    return runApiCommand("currency", trimmed);
  }
  return runApiCommand("crypto", trimmed);
}

async function sendVoterCaptchaPrompt(botToken, botKey, chatId, userId, epic, stateCd, challenge, replyToMessageId) {
  const expiresAt = Date.now() + (challenge.expiresInSeconds || 300) * 1000;
  const refTag = `${epic}|${stateCd || ""}|${challenge.captchaId}`;
  const caption = [
    `🗳️ <b>ECI VOTER VERIFICATION</b>`,
    `EPIC: <code>${escapeHtml(epic)}</code>${stateCd ? ` (${escapeHtml(stateCd)})` : ""}`,
    `<blockquote>🔐 <b>Reply to this image with the CAPTCHA text</b> (valid ~${Math.round((challenge.expiresInSeconds || 300) / 60)} min).</blockquote>`,
    `<code>Ref:${escapeHtml(refTag)}</code>`,
  ].join("\n");

  const replyMarkup = { force_reply: true, selective: true, input_field_placeholder: "Type CAPTCHA characters..." };

  let fullImgUrl = challenge.imageUrl || "";
  if (fullImgUrl.startsWith("/")) fullImgUrl = `${API_BASE_URL}${fullImgUrl}`;

  let sent = false;
  if (fullImgUrl) {
    void tgApi(botToken, "sendChatAction", { chat_id: chatId, action: "upload_photo" }).catch(() => {});
    const img = await downloadImageSafe(fullImgUrl);
    if (img) {
      await sendPhotoAndAutoDelete(botToken, chatId, img.buffer, "eci_captcha.jpg", img.contentType, caption, { replyToMessageId, replyMarkup });
      sent = true;
    }
  }
  if (!sent) {
    await tgSendMessage(botToken, chatId, `${caption}\n🖼️ ${escapeHtml(fullImgUrl)}`, { replyToMessageId, replyMarkup });
  }
  pendingVoterByChatUser.set(`${botKey}:${chatId}:${userId}`, { epic, stateCd, captchaId: challenge.captchaId, expiresAt });
}

export async function connectSingleTelegramBot(botToken, baseUrl) {
  if (!isValidTelegramToken(botToken)) {
    return { ok: false, statusCode: 400, error: `Invalid bot_token format (${maskBotToken(botToken)}).` };
  }
  const meRes = await tgApi(botToken, "getMe");
  if (!meRes.ok || !meRes.result) {
    return { ok: false, statusCode: 401, error: meRes.description || "Telegram getMe failed." };
  }
  botProfiles.set(botToken, meRes.result);

  const webhookUrl = `${baseUrl}/webhook/${encodeURIComponent(botToken)}`;
  const [setHookRes] = await Promise.all([
    tgApi(botToken, "setWebhook", {
      url: webhookUrl,
      allowed_updates: ["message", "edited_message", "callback_query", "inline_query"],
      drop_pending_updates: false,
      max_connections: 100,
    }),
    tgApi(botToken, "setMyCommands", { commands: TELEGRAM_BOT_COMMANDS }),
  ]);

  if (!setHookRes.ok) {
    return { ok: false, statusCode: 502, error: `Telegram setWebhook failed: ${setHookRes.description || "Unknown error"}` };
  }
  const hookInfoRes = await tgApi(botToken, "getWebhookInfo");
  return {
    ok: true,
    id: meRes.result.id,
    username: meRes.result.username,
    firstName: meRes.result.first_name,
    maskedToken: maskBotToken(botToken),
    webhookUrl: `${baseUrl}/webhook/${maskBotToken(botToken)}`,
    pendingUpdateCount: hookInfoRes.result?.pending_update_count ?? 0,
  };
}

async function runTelegramCommand(botToken, botKey, chatId, userId, isPrivate, rawText, replyToMessageId) {
  const t0 = Date.now();
  const trimmed = String(rawText || "").trim();
  if (!trimmed) return;

  const normalized = trimmed.startsWith("/") ? trimmed.slice(1) : trimmed;
  const firstSpace = normalized.search(/\s/);
  const cmdName = (firstSpace === -1 ? normalized : normalized.slice(0, firstSpace)).toLowerCase().split("@")[0];
  const arg = firstSpace === -1 ? "" : normalized.slice(firstSpace + 1).trim();

  const effectSuccess = isPrivate ? TG_EFFECT_FIRE : undefined;
  const effectAlt = isPrivate ? TG_EFFECT_THUMBS_UP : undefined;

  if (cmdName === "start" || cmdName === "help" || cmdName === "menu") {
    const profile = botProfiles.get(botToken);
    const startMsg = buildStartMessage(profile?.first_name || "Proxy InfoHub", isPrivate);
    await sendAndAutoDelete(botToken, chatId, startMsg.html, { replyToMessageId, replyMarkup: startMsg.replyMarkup, effectId: startMsg.effectId });
    return;
  }

  void tgApi(botToken, "sendChatAction", { chat_id: chatId, action: "typing" }).catch(() => {});

  // Directory DB commands
  if (["directory", "dir", "telecom", "num", "phone", "mobile", "numinfo", "aadhar", "aadhaar", "aadharinfo", "uid", "id", "email", "alt"].includes(cmdName)) {
    if (!arg) {
      await tgSendMessage(botToken, chatId, `ℹ️ <b>Usage:</b> <code>/${escapeHtml(cmdName)} &lt;value&gt;</code>`, { replyToMessageId });
      return;
    }
    let apiType = "directory";
    if (["num", "phone", "mobile", "numinfo", "telecom"].includes(cmdName)) apiType = "num";
    else if (["aadhar", "aadhaar", "aadharinfo", "uid", "id"].includes(cmdName)) apiType = "adhar";
    else if (cmdName === "email") apiType = "email";
    else if (cmdName === "alt") apiType = "alt";

    const res = await runApiCommand(apiType, arg);
    if (!res.success && !res.results) {
      await tgSendMessage(botToken, chatId, formatErrorMessage("Directory Error", `/${cmdName}`, res.error), { replyToMessageId });
      return;
    }
    const formatted = formatDirectoryDossierHtml(arg, apiType, res.results || [], res.executionTimeMs);
    await sendAndAutoDelete(botToken, chatId, formatted.html, {
      replyToMessageId,
      replyMarkup: formatted.replyMarkup,
      effectId: (res.results || []).length > 0 ? effectSuccess : undefined,
    });
    return;
  }

  // RC & Vehforced
  if (cmdName === "rc" || cmdName === "vehicle" || cmdName === "vin" || cmdName === "vehforced" || cmdName === "pbrc" || cmdName === "policybazaar") {
    const isForced = cmdName === "vehforced" || cmdName === "pbrc" || cmdName === "policybazaar";
    const apiType = isForced ? "vehforced" : "rc";
    if (!arg) {
      await tgSendMessage(botToken, chatId, `🚗 <b>Usage:</b> <code>/${apiType} UK07AC5261</code>`, { replyToMessageId });
      return;
    }
    const res = await runApiCommand(apiType, arg);
    if (!res.success || !res.data) {
      await tgSendMessage(botToken, chatId, formatErrorMessage("Vehicle RC Error", `/${apiType}`, res.error), { replyToMessageId });
      return;
    }
    const out = formatRcHtml(res);
    await sendAndAutoDelete(botToken, chatId, out.html, { replyToMessageId, replyMarkup: out.replyMarkup, effectId: effectSuccess });
    return;
  }

  // Instagram Profile
  if (cmdName === "insta" || cmdName === "instainfo" || cmdName === "ig" || cmdName === "instagram") {
    if (!arg) {
      await tgSendMessage(botToken, chatId, `📸 <b>Usage:</b> <code>/insta iammrweirdoo</code>`, { replyToMessageId });
      return;
    }
    const res = await runApiCommand("instainfo", arg);
    if (!res.success || !res.data) {
      await tgSendMessage(botToken, chatId, formatErrorMessage("Instagram Error", "/insta", res.error), { replyToMessageId });
      return;
    }
    const out = formatInstaCaptionAndFollowup(res);
    let sentPhoto = false;
    if (res.data.profilePicture) {
      const img = await downloadImageSafe(res.data.profilePicture, "https://www.instagram.com/");
      if (img) {
        const photoRes = await sendPhotoAndAutoDelete(botToken, chatId, img.buffer, `${res.data.username || "ig"}.jpg`, img.contentType, out.caption, {
          replyToMessageId,
          replyMarkup: out.replyMarkup,
          effectId: effectSuccess,
        });
        sentPhoto = Boolean(photoRes.ok);
      }
    }
    if (!sentPhoto) {
      await sendAndAutoDelete(botToken, chatId, out.fullHtml, { replyToMessageId, replyMarkup: out.replyMarkup, effectId: effectSuccess });
    }
    return;
  }

  // GSTIN
  if (cmdName === "gst") {
    if (!arg) {
      await tgSendMessage(botToken, chatId, `🏢 <b>Usage:</b> <code>/gst 27AAACR5055K1Z7</code>`, { replyToMessageId });
      return;
    }
    const res = await runApiCommand("gst", arg);
    if (!res.success || !res.data) {
      await tgSendMessage(botToken, chatId, formatErrorMessage("GSTIN Error", "/gst", res.error), { replyToMessageId });
      return;
    }
    const out = formatGstHtml(res);
    await sendAndAutoDelete(botToken, chatId, out.html, { replyToMessageId, replyMarkup: out.replyMarkup, effectId: effectSuccess });
    return;
  }

  // Voter EPIC + Live CAPTCHA flow via backend /api/voter + /api/voter/captcha
  if (cmdName === "voter") {
    const parts = arg.split(/\s+/).filter(Boolean);
    const epic = (parts[0] || "").toUpperCase();
    const stateCd = parts[1] ? parts[1].toUpperCase() : undefined;
    if (!epic) {
      await tgSendMessage(botToken, chatId, `🗳️ <b>Usage:</b> <code>/voter ZNO1150077</code>`, { replyToMessageId });
      return;
    }
    const q = new URLSearchParams({ q: epic });
    if (stateCd) q.set("stateCd", stateCd);
    const vRes = await callBackendPath(`/api/voter?${q.toString()}`);
    if (vRes.status === "ok" && vRes.data?.electoralRecord) {
      await tgSendMessage(botToken, chatId, formatVoterRecordHtml(vRes), { replyToMessageId, effectId: effectSuccess });
      return;
    }
    let challenge = vRes.data?.captchaChallenge;
    if (!challenge) {
      const capRes = await callBackendPath("/api/voter/captcha");
      if (capRes.success && capRes.captchaId) challenge = capRes;
    }
    if (challenge?.captchaId) {
      await sendVoterCaptchaPrompt(botToken, botKey, chatId, userId, epic, stateCd, challenge, replyToMessageId);
      return;
    }
    await tgSendMessage(botToken, chatId, formatErrorMessage("Voter Error", "/voter", vRes.error || "Failed"), { replyToMessageId });
    return;
  }

  // Snapchat
  if (cmdName === "snap" || cmdName === "snapchat" || cmdName === "snapchat_info") {
    if (!arg) {
      await tgSendMessage(botToken, chatId, `👻 <b>Usage:</b> <code>/snap mrbeast</code>`, { replyToMessageId });
      return;
    }
    const res = await runApiCommand("snapchat", arg);
    if (!res.success || !res.data) {
      await tgSendMessage(botToken, chatId, formatErrorMessage("Snapchat Error", "/snap", res.error), { replyToMessageId });
      return;
    }
    const out = formatSnapchatHtml(res);
    const picUrl = res.data.profilePicture || res.data.snapcodeUrl;
    let sentPhoto = false;
    if (picUrl) {
      const img = await downloadImageSafe(picUrl, "https://www.snapchat.com/");
      if (img) {
        const photoRes = await sendPhotoAndAutoDelete(botToken, chatId, img.buffer, `${res.data.username || "snap"}.jpg`, img.contentType, truncateSafe(out.html, 1000), {
          replyToMessageId,
          replyMarkup: out.replyMarkup,
          effectId: effectSuccess,
        });
        sentPhoto = Boolean(photoRes.ok);
      }
    }
    if (!sentPhoto) {
      await sendAndAutoDelete(botToken, chatId, out.html, { replyToMessageId, replyMarkup: out.replyMarkup, effectId: effectSuccess });
    }
    return;
  }

  // GitHub
  if (cmdName === "github" || cmdName === "gh") {
    if (!arg) {
      await tgSendMessage(botToken, chatId, `🐙 <b>Usage:</b> <code>/github facebook/react</code>`, { replyToMessageId });
      return;
    }
    const res = await runApiCommand("github", arg);
    if (!res.success || !res.data) {
      await tgSendMessage(botToken, chatId, formatErrorMessage("GitHub Error", "/github", res.error), { replyToMessageId });
      return;
    }
    const out = formatGithubHtml(res);
    await sendAndAutoDelete(botToken, chatId, out.html, { replyToMessageId, replyMarkup: out.replyMarkup, effectId: effectAlt });
    return;
  }

  // Multi-source /merge
  if (cmdName === "merge") {
    if (!arg) {
      await tgSendMessage(
        botToken,
        chatId,
        `🔀 <b>MULTI-SOURCE MERGE</b>\n<blockquote>Pass any mix of phone, Aadhaar, email, GSTIN, IFSC, PIN, RC, or @instagram:</blockquote>\n<code>/merge 9876543210 27AAACR5055K1Z7 SBIN0000001 UK07AC5261</code>`,
        { replyToMessageId }
      );
      return;
    }
    const tokens = arg.split(/[\s,]+/).filter(Boolean).slice(0, 8);
    const sections = await Promise.all(
      tokens.map(async (tok) => {
        try {
          const up = tok.toUpperCase();
          if (/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(up)) {
            const r = await runApiCommand("gst", up);
            return r.success && r.data ? formatGstHtml(r).html : `🏢 <b>GST ${escapeHtml(up)}:</b> ${escapeHtml(r.error)}`;
          }
          if (/^[A-Z]{4}0[A-Z0-9]{6}$/.test(up) || (/^\d{6,8}$/.test(tok) && tok.length >= 7)) {
            const r = await runApiCommand("bank", up);
            return r.success && r.data ? formatBankHtml(r) : `🏦 <b>Bank ${escapeHtml(up)}:</b> ${escapeHtml(r.error)}`;
          }
          if (parseVehicleIdentifier(up).kind !== "invalid") {
            const r = await runApiCommand("rc", up);
            return r.success && r.data ? formatRcHtml(r).html : `🚗 <b>RC ${escapeHtml(up)}:</b> ${escapeHtml(r.error)}`;
          }
          if (/^\d{6}$/.test(tok)) {
            const r = await runApiCommand("pincode", tok);
            return r.success && r.data ? formatPincodeHtml(r) : `📍 <b>PIN ${escapeHtml(tok)}:</b> ${escapeHtml(r.error)}`;
          }
          if (/^\+?\d{10,14}$/.test(tok)) {
            const r = await runApiCommand("num", tok);
            return formatDirectoryDossierHtml(tok, "phoneNumber", r.results || [], r.executionTimeMs).html;
          }
          if (/^\d{12}$/.test(tok)) {
            const r = await runApiCommand("adhar", tok);
            return formatDirectoryDossierHtml(tok, "aadharNumber", r.results || [], r.executionTimeMs).html;
          }
          if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tok)) {
            const [dbR, osR] = await Promise.all([runApiCommand("email", tok).catch(() => null), runApiCommand("osint", tok).catch(() => null)]);
            const parts = [];
            if (dbR) parts.push(formatDirectoryDossierHtml(tok, "email", dbR.results || [], dbR.executionTimeMs).html);
            if (osR?.success && osR.data) parts.push(formatOsintHtml(osR));
            return parts.join("\n\n");
          }
          if (/^https?:\/\//i.test(tok)) {
            const r = await runApiCommand("web", tok);
            return r.success && r.data ? formatWebMetaHtml(r) : `🔗 <b>Web:</b> ${escapeHtml(r.error)}`;
          }
          if (tok.startsWith("@")) {
            const r = await runApiCommand("instainfo", tok.slice(1));
            return r.success && r.data ? formatInstaCaptionAndFollowup(r).fullHtml : `📸 <b>IG:</b> ${escapeHtml(r.error)}`;
          }
          const r = await runApiCommand("recon", tok);
          return r.success && r.data ? formatReconHtml(r) : `🛡️ <b>Recon:</b> ${escapeHtml(r.error)}`;
        } catch (err) {
          return `⚠️ <b>${escapeHtml(tok)}:</b> ${escapeHtml(err?.message || "Failed")}`;
        }
      })
    );
    await tgSendMessage(
      botToken,
      chatId,
      [`🔀 <b>UNIFIED MULTI-SOURCE MERGE</b>  ·  <i>${tokens.length} queries in ${Date.now() - t0}ms</i>`, ``, ...sections].join("\n\n━━━━━━━━━━━━━━\n\n"),
      { replyToMessageId, effectId: effectSuccess }
    );
    return;
  }

  // Standard command map -> /user?type=...&key=D%40M0&term=...
  const commandMap = {
    recon: { usage: "/recon github.com", run: (a) => runApiCommand("recon", a), fmt: formatReconHtml },
    shodan: { usage: "/shodan 1.1.1.1", run: (a) => runApiCommand("recon", a), fmt: formatReconHtml },
    mac: { usage: "/mac 00:1A:2B:3C:4D:5E", run: (a) => runApiCommand("recon", a), fmt: formatReconHtml },
    oui: { usage: "/oui 00:1A:2B:3C:4D:5E", run: (a) => runApiCommand("recon", a), fmt: formatReconHtml },
    osint: { usage: "/osint torvalds", run: (a) => runApiCommand("osint", a), fmt: formatOsintHtml },
    breach: { usage: "/breach user@domain.com", run: (a) => runApiCommand("osint", a), fmt: formatOsintHtml },
    tg: { usage: "/tg durov", run: (a) => runApiCommand("osint", /^(tg:|telegram:|https?:\/\/|t\.me\/)/i.test(a) ? a : `tg:${a}`), fmt: formatOsintHtml },
    telegram: { usage: "/telegram durov", run: (a) => runApiCommand("osint", /^(tg:|telegram:|https?:\/\/|t\.me\/)/i.test(a) ? a : `tg:${a}`), fmt: formatOsintHtml },
    discord: { usage: "/discord python", run: (a) => runApiCommand("osint", /^(discord:|https?:\/\/|discord\.gg\/)/i.test(a) ? a : `discord:${a}`), fmt: formatOsintHtml },
    pass: { usage: "/pass hunter2", run: (a) => runApiCommand("osint", /^(pass|pw|password|sha1):/i.test(a) ? a : `pass:${a}`), fmt: formatOsintHtml },
    leak: { usage: "/leak hunter2", run: (a) => runApiCommand("osint", /^(pass|pw|password|sha1):/i.test(a) ? a : `pass:${a}`), fmt: formatOsintHtml },
    pwned: { usage: "/pwned hunter2", run: (a) => runApiCommand("osint", /^(pass|pw|password|sha1):/i.test(a) ? a : `pass:${a}`), fmt: formatOsintHtml },
    dev: { usage: "/dev facebook/react", run: runSmartDev, fmt: formatDevHtml },
    npm: { usage: "/npm axios", run: (a) => runApiCommand("pkg", `npm:${a}`), fmt: formatPkgHtml },
    pypi: { usage: "/pypi fastapi", run: (a) => runApiCommand("pkg", `pypi:${a}`), fmt: formatPkgHtml },
    crate: { usage: "/crate serde", run: (a) => runApiCommand("pkg", `crate:${a}`), fmt: formatPkgHtml },
    pkg: { usage: "/pkg axios", run: (a) => runApiCommand("pkg", a), fmt: formatPkgHtml },
    market: { usage: "/market 100 USD to INR", run: runSmartMarket, fmt: formatMarketHtml, allowEmpty: true },
    currency: { usage: "/currency 100 USD to INR", run: (a) => runApiCommand("currency", a || "USD"), fmt: formatCurrencyHtml, allowEmpty: true },
    fx: { usage: "/fx 100 USD to INR", run: (a) => runApiCommand("currency", a || "USD"), fmt: formatCurrencyHtml, allowEmpty: true },
    crypto: { usage: "/crypto BTC", run: (a) => runApiCommand("crypto", a || "top"), fmt: formatCryptoHtml, allowEmpty: true },
    stock: { usage: "/stock AAPL", run: (a) => runApiCommand("crypto", a ? `stock:${a}` : "stock:AAPL"), fmt: formatCryptoHtml },
    lang: { usage: "/lang ephemeral", run: (a) => runApiCommand("lang", a), fmt: formatLangHtml },
    tr: { usage: "/tr Good morning to spanish", run: (a) => runApiCommand("translate", a), fmt: formatTranslateHtml },
    translate: { usage: "/translate Good morning to spanish", run: (a) => runApiCommand("translate", a), fmt: formatTranslateHtml },
    dict: { usage: "/dict ephemeral", run: (a) => runApiCommand("dict", a), fmt: formatDictHtml },
    define: { usage: "/define ephemeral", run: (a) => runApiCommand("dict", a), fmt: formatDictHtml },
    ifsc: { usage: "/ifsc SBIN0000001", run: (a) => runApiCommand("ifsc", a), fmt: formatIfscHtml },
    bank: { usage: "/bank SBIN0000001", run: (a) => runApiCommand("bank", a), fmt: formatBankHtml },
    bin: { usage: "/bin 457173", run: (a) => runApiCommand("bank", a), fmt: formatBankHtml },
    pin: { usage: "/pin 400701", run: (a) => runApiCommand("pincode", a), fmt: formatPincodeHtml },
    pincode: { usage: "/pincode 400701", run: (a) => runApiCommand("pincode", a), fmt: formatPincodeHtml },
    weather: { usage: "/weather Mumbai", run: (a) => runApiCommand("weather", a), fmt: formatWeatherHtml },
    web: { usage: "/web https://github.com", run: (a) => runApiCommand("web", a), fmt: formatWebMetaHtml },
    unshorten: { usage: "/unshorten https://t.co/...", run: (a) => runApiCommand("web", a), fmt: formatWebMetaHtml },
    webmeta: { usage: "/webmeta https://github.com", run: (a) => runApiCommand("web", a), fmt: formatWebMetaHtml },
    meta: { usage: "/meta https://github.com", run: (a) => runApiCommand("web", a), fmt: formatWebMetaHtml },
    whois: { usage: "/whois github.com", run: (a) => runApiCommand("whois", a), fmt: formatWhoisHtml },
    rdap: { usage: "/rdap github.com", run: (a) => runApiCommand("whois", a), fmt: formatWhoisHtml },
    dns: { usage: "/dns openai.com", run: (a) => runApiCommand("dns", a), fmt: formatDnsHtml },
    dig: { usage: "/dig openai.com", run: (a) => runApiCommand("dns", a), fmt: formatDnsHtml },
    ip: { usage: "/ip 8.8.8.8", run: (a) => runApiCommand("ipinfo", a), fmt: formatIpInfoHtml },
    ipinfo: { usage: "/ipinfo 8.8.8.8", run: (a) => runApiCommand("ipinfo", a), fmt: formatIpInfoHtml },
    ssl: { usage: "/ssl github.com", run: (a) => runApiCommand("ssl", a), fmt: formatSslHtml },
    tls: { usage: "/tls github.com", run: (a) => runApiCommand("ssl", a), fmt: formatSslHtml },
    emailcheck: { usage: "/emailcheck user@domain.com", run: (a) => runApiCommand("emailcheck", a), fmt: formatEmailCheckHtml },
    mx: { usage: "/mx user@domain.com", run: (a) => runApiCommand("emailcheck", a), fmt: formatEmailCheckHtml },
    username: { usage: "/username torvalds", run: (a) => runApiCommand("username", a), fmt: formatUsernameHtml },
    subdomains: { usage: "/subdomains openai.com", run: (a) => runApiCommand("subdomains", a), fmt: formatSubdomainsHtml },
    subs: { usage: "/subs openai.com", run: (a) => runApiCommand("subdomains", a), fmt: formatSubdomainsHtml },
    yt: { usage: "/yt @MrBeast", run: (a) => runApiCommand("youtube", a), fmt: formatYoutubeHtml },
    youtube: { usage: "/youtube dQw4w9WgXcQ", run: (a) => runApiCommand("youtube", a), fmt: formatYoutubeHtml },
    ytdl: { usage: "/ytdl dQw4w9WgXcQ", run: (a) => runApiCommand("ytdl", a), fmt: formatMediaDownloadHtml },
    ytmp4: { usage: "/ytmp4 dQw4w9WgXcQ", run: (a) => runApiCommand("ytdl", a), fmt: formatMediaDownloadHtml },
    instadl: { usage: "/instadl URL", run: (a) => runApiCommand("instadl", a), fmt: formatMediaDownloadHtml },
    reeldl: { usage: "/reeldl URL", run: (a) => runApiCommand("instadl", a), fmt: formatMediaDownloadHtml },
    pinterest: { usage: "/pinterest supercar", run: (a) => runApiCommand("pinterest", a || "minimalist"), fmt: formatMediaDownloadHtml, allowEmpty: true },
    pint: { usage: "/pint supercar", run: (a) => runApiCommand("pinterest", a || "minimalist"), fmt: formatMediaDownloadHtml, allowEmpty: true },
    tiktok: { usage: "/tiktok URL", run: (a) => runApiCommand("tiktok", a), fmt: formatMediaDownloadHtml },
    tt: { usage: "/tt URL", run: (a) => runApiCommand("tiktok", a), fmt: formatMediaDownloadHtml },
    videodl: { usage: "/videodl URL", run: (a) => runApiCommand("videodl", a), fmt: formatMediaDownloadHtml },
    dl: { usage: "/dl URL", run: (a) => runApiCommand("videodl", a), fmt: formatMediaDownloadHtml },
    wiki: { usage: "/wiki Artificial intelligence", run: (a) => runApiCommand("wiki", a), fmt: formatWikiHtml },
    news: { usage: "/news technology", run: (a) => runApiCommand("news", a || "top"), fmt: formatNewsHtml, allowEmpty: true },
    play: { usage: "/play whatsapp", run: (a) => runApiCommand("playstore", a), fmt: formatPlaystoreHtml },
    playstore: { usage: "/playstore whatsapp", run: (a) => runApiCommand("playstore", a), fmt: formatPlaystoreHtml },
    app: { usage: "/app whatsapp", run: (a) => runApiCommand("playstore", a), fmt: formatPlaystoreHtml },
  };

  const handler = commandMap[cmdName];
  if (handler) {
    if (!arg && !handler.allowEmpty) {
      await tgSendMessage(botToken, chatId, `ℹ️ <b>Usage:</b> <code>${escapeHtml(handler.usage)}</code>`, { replyToMessageId });
      return;
    }
    const res = await handler.run(arg);
    if (!res.success || !res.data) {
      await tgSendMessage(botToken, chatId, formatErrorMessage(`${cmdName.toUpperCase()} Error`, `/${cmdName}`, res.error), { replyToMessageId });
      return;
    }
    await tgSendMessage(botToken, chatId, handler.fmt(res), { replyToMessageId, effectId: effectAlt });
    return;
  }

  await tgSendMessage(
    botToken,
    chatId,
    `❓ <b>Unknown Command:</b> <code>/${escapeHtml(cmdName)}</code>\n<blockquote>Send /start or /help to view all supported commands.</blockquote>`,
    { replyToMessageId }
  );
}

export async function handleTelegramUpdate(botToken, update) {
  pruneMaps();
  const botKey = botToken.split(":")[0] || "bot";
  const updateId = update?.update_id;
  if (updateId !== undefined) {
    const dedupeKey = `${botKey}:${updateId}`;
    if (processedUpdateIds.has(dedupeKey)) return;
    processedUpdateIds.set(dedupeKey, Date.now());
  }

  // Inline Query
  if (update?.inline_query) {
    const iq = update.inline_query;
    const rawQ = String(iq.query || "").trim();
    if (!rawQ) {
      await tgApi(botToken, "answerInlineQuery", {
        inline_query_id: iq.id,
        cache_time: 60,
        results: [
          {
            type: "article",
            id: "help",
            title: "Type /rc UK07AC5261, /recon github.com, /news tech...",
            description: "Supports /rc, /recon, /osint, /news, /yt, /wiki, /market, /dev, /bank",
            input_message_content: { message_text: "🚀 Use <code>@bot /recon github.com</code> or <code>/start</code>!", parse_mode: "HTML" },
          },
        ],
      });
      return;
    }
    let htmlResult = "";
    try {
      const isRcAuto = parseVehicleIdentifier(rawQ).kind !== "invalid";
      const normalizedQ = rawQ.startsWith("/") ? rawQ : `/${isRcAuto ? "rc" : /^([0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}$|^(\d{1,3}\.){3}\d{1,3}$|^[a-z0-9.-]+\.[a-z]{2,}$/i.test(rawQ) ? "recon" : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawQ) ? "osint" : "news"} ${rawQ}`;
      const norm = normalizedQ.slice(1);
      const sp = norm.search(/\s/);
      const cmd = (sp === -1 ? norm : norm.slice(0, sp)).toLowerCase();
      const argQ = sp === -1 ? "" : norm.slice(sp + 1).trim();

      if (cmd === "rc" || cmd === "vin") {
        const r = await runApiCommand("rc", argQ);
        htmlResult = r.success && r.data ? formatRcHtml(r).html : formatErrorMessage("RC Error", "/rc", r.error);
      } else if (cmd === "vehforced" || cmd === "pbrc") {
        const r = await runApiCommand("vehforced", argQ);
        htmlResult = r.success && r.data ? formatRcHtml(r).html : formatErrorMessage("VehForced Error", "/vehforced", r.error);
      } else if (cmd === "recon" || cmd === "shodan" || cmd === "mac") {
        const r = await runApiCommand("recon", argQ);
        htmlResult = r.success && r.data ? formatReconHtml(r) : formatErrorMessage("Recon Error", "/recon", r.error);
      } else if (cmd === "osint") {
        const r = await runApiCommand("osint", argQ);
        htmlResult = r.success && r.data ? formatOsintHtml(r) : formatErrorMessage("OSINT Error", "/osint", r.error);
      } else if (cmd === "market") {
        const r = await runSmartMarket(argQ || "top");
        htmlResult = r.success && r.data ? formatMarketHtml(r) : formatErrorMessage("Market Error", "/market", r.error);
      } else if (cmd === "wiki") {
        const r = await runApiCommand("wiki", argQ);
        htmlResult = r.success && r.data ? formatWikiHtml(r) : formatErrorMessage("Wiki Error", "/wiki", r.error);
      } else if (cmd === "bank" || cmd === "bin") {
        const r = await runApiCommand("bank", argQ);
        htmlResult = r.success && r.data ? formatBankHtml(r) : formatErrorMessage("Bank Error", "/bank", r.error);
      } else if (cmd === "dev") {
        const r = await runSmartDev(argQ);
        htmlResult = r.success && r.data ? formatDevHtml(r) : formatErrorMessage("Dev Error", "/dev", r.error);
      } else if (cmd === "lang") {
        const r = await runApiCommand("lang", argQ);
        htmlResult = r.success && r.data ? formatLangHtml(r) : formatErrorMessage("Lang Error", "/lang", r.error);
      } else if (cmd === "yt" || cmd === "youtube") {
        const r = await runApiCommand("youtube", argQ);
        htmlResult = r.success && r.data ? formatYoutubeHtml(r) : formatErrorMessage("YouTube Error", "/yt", r.error);
      } else {
        const r = await runApiCommand("news", argQ || "top");
        htmlResult = r.success && r.data ? formatNewsHtml(r) : formatErrorMessage("News Error", "/news", r.error);
      }
    } catch (err) {
      htmlResult = formatErrorMessage("Inline Error", rawQ, err?.message || "Failed");
    }

    await tgApi(botToken, "answerInlineQuery", {
      inline_query_id: iq.id,
      cache_time: 120,
      results: [
        {
          type: "article",
          id: `${Date.now()}`,
          title: `Result: ${rawQ}`,
          description: htmlResult.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 120),
          input_message_content: { message_text: truncateSafe(htmlResult, 4050), parse_mode: "HTML", disable_web_page_preview: true },
        },
      ],
    });
    return;
  }

  // Inline Keyboard Callback
  if (update?.callback_query) {
    const cq = update.callback_query;
    const chatId = cq.message?.chat?.id;
    const userId = cq.from?.id || chatId;
    const isPrivate = cq.message?.chat?.type === "private";
    const data = cq.data || "";
    void tgApi(botToken, "answerCallbackQuery", { callback_query_id: cq.id, text: "⚡ Running..." }).catch(() => {});
    if (chatId && data.startsWith("cmd:")) {
      await runTelegramCommand(botToken, botKey, chatId, userId, isPrivate, data.slice(4));
    }
    return;
  }

  // Messages
  const msg = update?.message || update?.edited_message;
  if (!msg || !msg.chat?.id) return;
  const chatId = msg.chat.id;
  const userId = msg.from?.id || chatId;
  const messageId = msg.message_id;
  const isPrivate = msg.chat.type === "private";
  const text = (msg.text || msg.caption || "").trim();
  if (!text) return;

  if (text.startsWith("/") && messageId) {
    tgReact(botToken, chatId, messageId, "⚡").catch(() => {});
  }

  if (!text.startsWith("/")) {
    // Check stateless reply caption Ref tag OR in-memory pending voter session
    const replyCaption = String(msg.reply_to_message?.caption || msg.reply_to_message?.text || "");
    const refMatch = replyCaption.match(/Ref:([A-Z0-9]+)\|([A-Z]*)\|([A-Za-z0-9_-]+)/);
    let pending = refMatch
      ? { epic: refMatch[1], stateCd: refMatch[2] || undefined, captchaId: refMatch[3], expiresAt: Date.now() + 60_000 }
      : pendingVoterByChatUser.get(`${botKey}:${chatId}:${userId}`);

    if (pending && pending.expiresAt > Date.now() && text.length <= 16 && !/\s/.test(text)) {
      pendingVoterByChatUser.delete(`${botKey}:${chatId}:${userId}`);
      await tgApi(botToken, "sendChatAction", { chat_id: chatId, action: "typing" });
      const q = new URLSearchParams({ q: pending.epic, captchaId: pending.captchaId, captchaData: text });
      if (pending.stateCd) q.set("stateCd", pending.stateCd);
      const vRes = await callBackendPath(`/api/voter?${q.toString()}`);

      if (vRes.status === "ok" && vRes.data?.electoralRecord) {
        await tgSendMessage(botToken, chatId, formatVoterRecordHtml(vRes), { replyToMessageId: messageId, effectId: isPrivate ? TG_EFFECT_FIRE : undefined });
        return;
      }
      if (vRes.status === "captcha_required") {
        let challenge = vRes.data?.captchaChallenge;
        if (!challenge) {
          const fresh = await callBackendPath("/api/voter/captcha");
          if (fresh.success) challenge = fresh;
        }
        if (challenge?.captchaId) {
          await tgSendMessage(botToken, chatId, `⚠️ <i>Invalid or expired CAPTCHA. Sending a fresh image...</i>`, { replyToMessageId: messageId });
          await sendVoterCaptchaPrompt(botToken, botKey, chatId, userId, pending.epic, pending.stateCd, challenge, messageId);
          return;
        }
      }
      await tgSendMessage(botToken, chatId, formatErrorMessage("Voter Lookup", "/voter", vRes.error || "Verification failed"), { replyToMessageId: messageId });
      return;
    }

    if (isPrivate) {
      const up = text.toUpperCase();
      const buttons = [];
      if (/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(up)) {
        buttons.push([{ text: `🏢 Lookup GSTIN ${up}`, callback_data: `cmd:/gst ${up}` }]);
      } else if (/^[A-Z]{4}0[A-Z0-9]{6}$/.test(up)) {
        buttons.push([{ text: `🏦 Bank IFSC ${up}`, callback_data: `cmd:/bank ${up}` }]);
      } else if (parseVehicleIdentifier(up).kind !== "invalid") {
        const pv = parseVehicleIdentifier(up);
        buttons.push(
          pv.isIndianRc
            ? [
                { text: `🚗 RC + PB (${pv.normalized})`, callback_data: `cmd:/rc ${pv.normalized}` },
                { text: `⚡ Direct PB (/vehforced)`, callback_data: `cmd:/vehforced ${pv.normalized}` },
              ]
            : [{ text: `🚙 Decode VIN ${pv.normalized}`, callback_data: `cmd:/rc ${pv.normalized}` }]
        );
      } else if (/^\d{10}$/.test(text)) {
        buttons.push([
          { text: `📱 Phone Directory`, callback_data: `cmd:/num ${text}` },
          { text: `📞 Alt Phone`, callback_data: `cmd:/alt ${text}` },
        ]);
      } else if (/^\d{12}$/.test(text)) {
        buttons.push([{ text: `🪪 Aadhaar / ID Lookup`, callback_data: `cmd:/aadhar ${text}` }]);
      } else if (/^\d{6}$/.test(text)) {
        buttons.push([
          { text: `📍 India Post PIN ${text}`, callback_data: `cmd:/pin ${text}` },
          { text: `💳 Card BIN ${text}`, callback_data: `cmd:/bank ${text}` },
        ]);
      } else if (/^[A-Z]{3}\d{7}$/.test(up)) {
        buttons.push([{ text: `🗳️ Voter ID ${up}`, callback_data: `cmd:/voter ${up}` }]);
      } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
        buttons.push([
          { text: `🕵️ Email OSINT`, callback_data: `cmd:/osint ${text}` },
          { text: `📧 Email Directory`, callback_data: `cmd:/email ${text}` },
        ]);
      } else if (/^https?:\/\//i.test(text)) {
        buttons.push([
          { text: `📥 Download Media`, callback_data: `cmd:/videodl ${text}` },
          { text: `🔗 Scrape Webpage`, callback_data: `cmd:/web ${text}` },
        ]);
      } else {
        const cleanUser = text.replace(/^@/, "").trim();
        if (/^[a-zA-Z0-9._]{2,35}$/.test(cleanUser)) {
          buttons.push([
            { text: `🕵️ Username OSINT`, callback_data: `cmd:/osint ${cleanUser}` },
            { text: `📸 Instagram @${cleanUser}`, callback_data: `cmd:/insta ${cleanUser}` },
          ]);
        }
      }
      if (buttons.length > 0) {
        await tgSendMessage(
          botToken,
          chatId,
          `✨ <b>Detected Input:</b> <code>${escapeHtml(text)}</code>\n<blockquote>Tap an action below or use slash commands like <code>/recon</code>, <code>/osint</code>, <code>/rc</code>, <code>/num</code>:</blockquote>`,
          { replyToMessageId: messageId, replyMarkup: { inline_keyboard: buttons } }
        );
      }
    }
    return;
  }

  await runTelegramCommand(botToken, botKey, chatId, userId, isPrivate, text, messageId);
}
