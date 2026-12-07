import { TG_EFFECT_CONFETTI } from "./config.mjs";

export function escapeHtml(text) {
  if (text === undefined || text === null) return "";
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function escapeAttr(url) {
  return String(url || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

export function formatNum(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return "N/A";
  return Number(n).toLocaleString("en-US");
}

export function truncateSafe(str, maxLen) {
  const s = String(str || "");
  if (s.length <= maxLen) return s;
  return `${s.slice(0, Math.max(0, maxLen - 3))}...`;
}

export function formatErrorMessage(title, command, errMsg) {
  return [
    `⚠️ <b>${escapeHtml(title)}</b>`,
    `<blockquote><b>Command:</b> <code>${escapeHtml(command)}</code>\n<b>Details:</b> ${escapeHtml(errMsg)}</blockquote>`,
  ].join("\n");
}

export function parseVehicleIdentifier(raw) {
  const clean = String(raw || "").trim().toUpperCase().replace(/[\s-]+/g, "");
  if (!clean) return { kind: "invalid", isIndianRc: false, normalized: "" };
  // Standard Indian RC: e.g. UK07AC5261, MH12DE1433, DL10CE8952, 22BH1234AB
  if (/^[A-Z]{2}\d{1,2}[A-Z]{0,3}\d{3,4}$/.test(clean) || /^\d{2}BH\d{4}[A-Z]{1,2}$/.test(clean)) {
    return { kind: "indian_rc", isIndianRc: true, normalized: clean };
  }
  // Global 17-char VIN (excludes I, O, Q)
  if (/^[A-HJ-NPR-Z0-9]{17}$/.test(clean)) {
    return { kind: "global_vin", isIndianRc: false, normalized: clean };
  }
  return { kind: "invalid", isIndianRc: false, normalized: clean };
}

export function buildStartMessage(botFirstName, isPrivate) {
  const html = [
    `🚀 <b>${escapeHtml(botFirstName || "ICMR InfoHub")} — Live Intelligence Bot</b>`,
    ``,
    `<blockquote>✨ <i>Unified OSINT, Directory, Government, Vehicle (VahanX + PolicyBazaar), Social &amp; Media Downloader Hub.</i></blockquote>`,
    ``,
    `📂 <b>Directory &amp; Telecom OSINT</b>`,
    `<blockquote>• 🗂️ <code>/directory 9876543210</code> — Auto-detect Phone, Aadhaar, Email + Telecom OSINT`,
    `• 📱 <code>/num 9876543210</code> — Mobile directory + E.164 carrier &amp; circle`,
    `• 🪪 <code>/aadhar 886553666165</code> — Aadhaar / ID linked records`,
    `• 📧 <code>/email someone@gmail.com</code> — Email lookup in remote directory`,
    `• 📞 <code>/alt 9999400000</code> — Alternate mobile cross-check</blockquote>`,
    ``,
    `🏛️ <b>Gov, Vehicle &amp; Banking Intelligence</b>`,
    `<blockquote>• 🚗 <code>/rc UK07AC5261</code> or <code>/vin 1HGCM82633A004352</code> — VahanX + PolicyBazaar RC &amp; VIN`,
    `• ⚡ <code>/vehforced UK07AC5261</code> — Direct PolicyBazaar RC scrape`,
    `• 🏢 <code>/gst 27AAACR5055K1Z7</code> — 3-site CAPTCHA-free GSTIN merge`,
    `• 🗳️ <code>/voter ZNO1150077</code> — Official ECI Voter ID + live CAPTCHA`,
    `• 🏦 <code>/bank SBIN0000001</code> or <code>/bin 457173</code> — RBI IFSC + Card BIN OSINT</blockquote>`,
    ``,
    `🕵️ <b>Unified Recon &amp; Identity OSINT</b>`,
    `<blockquote expandable>• 🛡️ <code>/recon github.com</code> · <code>/shodan 1.1.1.1</code> · <code>/mac 00:1A:2B:3C:4D:5E</code>`,
    `• 🕵️ <code>/osint torvalds</code> · <code>/tg durov</code> · <code>/discord python</code> · <code>/pass hunter2</code>`,
    `• 🌐 <code>/web https://github.com</code> — Unshortener, article text, SEO &amp; tech stack</blockquote>`,
    ``,
    `📥 <b>Media Downloaders, Dev &amp; Utilities</b>`,
    `<blockquote expandable>• 📸 <code>/insta iammrweirdoo</code> · <code>/instadl URL</code> — Instagram Profile &amp; Reel/Post DL`,
    `• ▶️ <code>/yt @MrBeast</code> · <code>/ytdl dQw4w9WgXcQ</code> — YouTube Transcript &amp; Stream DL`,
    `• 📌 <code>/pinterest supercar</code> · 🎵 <code>/tiktok URL</code> · 🌐 <code>/videodl URL</code>`,
    `• 👻 <code>/snap mrbeast</code> · 📱 <code>/play whatsapp</code> · 📰 <code>/news technology</code>`,
    `• 📚 <code>/wiki AI</code> · 💻 <code>/dev facebook/react</code> · 💹 <code>/market 100 USD to INR</code>`,
    `• 🗣️ <code>/lang ephemeral</code> · 📍 <code>/pin 400701</code> · 🌦️ <code>/weather Mumbai</code> · 🔀 <code>/merge ...</code></blockquote>`,
    ``,
    `💡 <i>Tip: Use inline mode (@bot query) anywhere or tap a quick-test button below!</i>`,
  ].join("\n");

  const replyMarkup = {
    inline_keyboard: [
      [
        { text: "🚗 Test /rc", callback_data: "cmd:/rc UK07AC5261" },
        { text: "⚡ Test /vehforced", callback_data: "cmd:/vehforced UK07AC5261" },
      ],
      [
        { text: "🛡️ Test /recon", callback_data: "cmd:/recon github.com" },
        { text: "🕵️ Test /osint", callback_data: "cmd:/osint torvalds" },
      ],
      [
        { text: "📸 Test /insta", callback_data: "cmd:/insta iammrweirdoo" },
        { text: "🏢 Test /gst", callback_data: "cmd:/gst 27AAACR5055K1Z7" },
      ],
      [
        { text: "📰 Test /news", callback_data: "cmd:/news technology" },
        { text: "💹 Test /market", callback_data: "cmd:/market BTC" },
      ],
    ],
  };

  return {
    html,
    replyMarkup,
    effectId: isPrivate ? TG_EFFECT_CONFETTI : undefined,
  };
}

export function formatDirectoryDossierHtml(query, fieldLabel, records, executionTimeMs) {
  if (!records || records.length === 0) {
    return {
      html: [
        `🔍 <b>DIRECTORY SEARCH — NO MATCH</b>`,
        `<blockquote>No records found for <code>${escapeHtml(query)}</code> in <i>${escapeHtml(fieldLabel)}</i>.</blockquote>`,
        `⚡ <i>Completed in ${executionTimeMs}ms</i>`,
      ].join("\n"),
    };
  }

  const clean = (v) => {
    if (!v) return null;
    const t = String(v).trim();
    if (!t || /^[*\s•-]+$/.test(t) || t.toUpperCase() === "N/A") return null;
    return t;
  };

  const names = new Set();
  const fathers = new Set();
  const phones = new Set();
  const alts = new Set();
  const ids = new Set();
  const emails = new Set();
  const circles = new Set();
  const addresses = new Set();
  const pins = new Set();

  for (const r of records) {
    const n = clean(r.name);
    if (n) names.add(n);
    const fn = clean(r.fathersName || r.fname);
    if (fn) fathers.add(fn);
    const ph = clean(r.phoneNumber || r.mobile);
    if (ph) phones.add(ph);
    const al = clean(r.otherNumber || r.alt);
    if (al) alts.add(al);
    const id = clean(r.aadharNumber || r.id);
    if (id) ids.add(id);
    const em = clean(r.email);
    if (em) emails.add(em);
    const ci = clean(r.circle);
    if (ci) circles.add(ci);
    const addr = [r.address, r.town, r.district, r.state, r.pincode].map(clean).filter(Boolean).join(", ");
    if (addr) {
      addresses.add(addr);
      const pm = addr.match(/\b(\d{6})\b/);
      if (pm?.[1]) pins.add(pm[1]);
    }
  }

  const lines = [
    `📂 <b>MERGED DIRECTORY PROFILE</b>`,
    `Query: <code>${escapeHtml(query)}</code>  ·  <b>${records.length}</b> ${records.length === 1 ? "row" : "rows"} merged`,
    ``,
    `<blockquote>👤 <b>Names:</b> ${names.size ? Array.from(names).map(escapeHtml).join(", ") : "<i>N/A</i>"}`,
    ...(fathers.size ? [`👪 <b>Father / Rel:</b> ${Array.from(fathers).map(escapeHtml).join(", ")}`] : []),
    `📱 <b>Mobile:</b> ${phones.size ? Array.from(phones).map((p) => `<code>${escapeHtml(p)}</code>`).join(", ") : "<i>N/A</i>"}`,
    ...(alts.size ? [`📞 <b>Alternate:</b> ${Array.from(alts).map((a) => `<code>${escapeHtml(a)}</code>`).join(", ")}`] : []),
    ...(ids.size ? [`🪪 <b>Aadhaar / ID:</b> ${Array.from(ids).map((i) => `<code>${escapeHtml(i)}</code>`).join(", ")}`] : []),
    ...(emails.size ? [`📧 <b>Email:</b> ${Array.from(emails).map((e) => `<code>${escapeHtml(e)}</code>`).join(", ")}`] : []),
    ...(circles.size ? [`📡 <b>Circle:</b> ${Array.from(circles).map(escapeHtml).join(" · ")}`] : []),
    `</blockquote>`,
  ];

  if (addresses.size > 0) {
    lines.push(`<blockquote expandable>🏠 <b>Addresses (${addresses.size}):</b>\n• ${Array.from(addresses).slice(0, 6).map(escapeHtml).join("\n• ")}</blockquote>`);
  }
  if (records.length > 1) {
    const rawRows = records.slice(0, 6).map((r, i) => {
      const p = r.phoneNumber || r.mobile || "N/A";
      const id = r.aadharNumber || r.id || "N/A";
      return `${i + 1}. <b>${escapeHtml(r.name || "Unknown")}</b> · 📱 <code>${escapeHtml(p)}</code> · 🪪 <code>${escapeHtml(id)}</code>`;
    });
    lines.push(`<blockquote expandable>📋 <b>Matched Rows (${records.length}):</b>\n${rawRows.join("\n")}</blockquote>`);
  }
  lines.push(`⚡ <i>Remote lookup in ${executionTimeMs}ms</i>`);

  const firstPin = Array.from(pins)[0];
  const firstAlt = Array.from(alts)[0];
  const firstEmail = Array.from(emails)[0];
  const rowButtons = [];
  if (firstPin) rowButtons.push({ text: `📍 Check PIN ${firstPin}`, callback_data: `cmd:/pin ${firstPin}` });
  if (firstAlt) rowButtons.push({ text: `📞 Lookup Alt`, callback_data: `cmd:/alt ${firstAlt}` });
  if (firstEmail && rowButtons.length < 3) rowButtons.push({ text: `🕵️ Email OSINT`, callback_data: `cmd:/osint ${firstEmail}` });

  return {
    html: lines.join("\n"),
    ...(rowButtons.length ? { replyMarkup: { inline_keyboard: [rowButtons] } } : {}),
  };
}

export function formatRcHtml(res) {
  const d = res.data;
  if (d.mode === "global_vin" && d.vinDetails) {
    const v = d.vinDetails;
    const title = [v.modelYear, v.make, v.model].filter(Boolean).join(" ") || d.registrationNumber;
    const lines = [
      `🚙 <b>GLOBAL VIN DECODER (NHTSA vPIC)</b>`,
      `<b>${escapeHtml(title)}</b>  ·  <code>${escapeHtml(v.vin)}</code>`,
      ``,
      `<blockquote>🏭 <b>Manufacturer:</b> ${escapeHtml(v.manufacturer || "N/A")}`,
      `🌍 <b>Plant:</b> ${escapeHtml([v.plantCity, v.plantCountry].filter(Boolean).join(", ") || "N/A")}`,
      `🚗 <b>Body / Type:</b> ${escapeHtml([v.bodyClass, v.vehicleType].filter(Boolean).join(" · ") || "N/A")}`,
      `⚙️ <b>Engine:</b> ${escapeHtml([v.engineCylinders ? `${v.engineCylinders} cyl` : null, v.displacementL ? `${v.displacementL}L` : null, v.fuelTypePrimary].filter(Boolean).join(" · ") || "N/A")}`,
      `🛞 <b>Drive / Trans:</b> ${escapeHtml([v.driveType, v.transmissionStyle].filter(Boolean).join(" · ") || "N/A")}`,
      ...(v.gvwr || v.abs ? [`🛡️ <b>GVWR / ABS:</b> ${escapeHtml([v.gvwr, v.abs ? `ABS: ${v.abs}` : null].filter(Boolean).join(" · "))}`] : []),
      `</blockquote>`,
      `⚡ <i>Decoded in ${res.executionTimeMs}ms${res.cached ? " · Cached" : ""}</i>`,
    ];
    return {
      html: lines.join("\n"),
      replyMarkup: { inline_keyboard: [[{ text: "🔄 Refresh VIN", callback_data: `cmd:/rc ${d.registrationNumber}` }]] },
    };
  }

  const vx = d.vahanx || (d.mode !== "vehforced" ? d : null);
  const pb = d.policybazaar || null;
  const isVehforced = d.mode === "vehforced";
  const makerModel = [d.manufacturer, d.model].filter(Boolean).join(" ") || d.registrationNumber;
  const isActive = /active/i.test(d.registrationStatus || "");
  const challanCount = d.challanInfo?.totalChallans;

  const lines = [
    isVehforced ? `⚡ <b>POLICYBAZAAR DIRECT RC DOSSIER (/vehforced)</b>` : `🚗 <b>DUAL-SOURCE VEHICLE RC DOSSIER</b>`,
    `<b>${escapeHtml(makerModel)}</b>  ·  <code>${escapeHtml(d.registrationNumber)}</code>${
      Array.isArray(d.sourcesSucceeded) && d.sourcesSucceeded.length ? `\n<i>Sources: ${escapeHtml(d.sourcesSucceeded.join(" + "))}</i>` : ""
    }`,
    ``,
  ];

  if (vx) {
    lines.push(
      `<blockquote>🔹 <b>VAHANX RC &amp; RTO RECORD</b>`,
      `${vx.ownerName ? `👤 <b>Owner:</b> <b>${escapeHtml(vx.ownerName)}</b>${vx.ownerSerial ? ` (${escapeHtml(vx.ownerSerial)})` : ""}` : vx.ownerSerial ? `👤 <b>Owner Serial:</b> ${escapeHtml(vx.ownerSerial)}` : `👤 <b>Owner:</b> N/A`}`,
      `🏛️ <b>RTO:</b> ${escapeHtml(vx.registeredRto || "N/A")}${vx.rtoCode ? ` (<code>${escapeHtml(vx.rtoCode)}</code>)` : ""}`,
      `${isActive ? "🟢" : "🟡"} <b>Status:</b> <b>${escapeHtml(vx.registrationStatus || d.registrationStatus)}</b>`,
      `🚙 <b>Class:</b> ${escapeHtml(vx.vehicleClass || "N/A")}`,
      `⛽ <b>Fuel:</b> ${escapeHtml([vx.fuelType, vx.fuelNorms].filter(Boolean).join(" · ") || "N/A")}`,
      `📅 <b>Reg Date:</b> <code>${escapeHtml(vx.registrationDate || "N/A")}</code>${vx.vehicleAge ? ` (${escapeHtml(vx.vehicleAge)})` : ""}`,
      ...(vx.chassisNumberMasked || vx.engineNumberMasked
        ? [`🔑 <b>Chassis / Engine:</b> <code>${escapeHtml(vx.chassisNumberMasked || "N/A")}</code> / <code>${escapeHtml(vx.engineNumberMasked || "N/A")}</code>`]
        : []),
      `⚙️ <b>Specs:</b> ${escapeHtml([vx.cubicCapacity, vx.seatingCapacity, vx.permitType].filter(Boolean).join(" · ") || "N/A")}`,
      `🛡️ <b>Insurance:</b> ${escapeHtml(vx.insuranceCompany || "N/A")}${vx.insurancePolicyNumber ? ` (<code>${escapeHtml(vx.insurancePolicyNumber)}</code>)` : ""}`,
      `📆 <b>Ins. / Fit / Tax:</b> <code>${escapeHtml(vx.insuranceValidity || "N/A")}</code> · <code>${escapeHtml(vx.fitnessUpto || "N/A")}</code> · <code>${escapeHtml(vx.taxUpto || "N/A")}</code>`,
      `💨 <b>PUC:</b> <code>${escapeHtml([vx.pucNumber, vx.pucValidity].filter(Boolean).join(" · ") || "N/A")}</code>`,
      `🏦 <b>Financer / Blacklist:</b> ${escapeHtml(vx.financerStatus || "N/A")} · ${escapeHtml(vx.blacklistStatus || "N/A")}</blockquote>`
    );
  }
  if (pb) {
    const pbVehicle = [pb.make, pb.model, pb.variant].filter(Boolean).join(" ");
    lines.push(
      `<blockquote>⚡ <b>POLICYBAZAAR SCRAPE</b>`,
      ...(pb.ownerName ? [`👤 <b>Owner:</b> <b>${escapeHtml(pb.ownerName)}</b>${pb.ownerCount ? ` (${escapeHtml(pb.ownerCount)})` : ""}`] : []),
      ...(pbVehicle ? [`🚘 <b>Vehicle:</b> ${escapeHtml(pbVehicle)}`] : []),
      `🏛️ <b>RTO / Class:</b> ${escapeHtml([pb.rto, pb.vehicleClass].filter(Boolean).join(" · ") || "N/A")}`,
      `📅 <b>Reg Date / Year:</b> <code>${escapeHtml(pb.registrationDate || pb.registrationYear || "N/A")}</code>${pb.rcStatus ? ` · <b>Status:</b> ${escapeHtml(pb.rcStatus)}` : ""}`,
      `⛽ <b>Fuel / Color:</b> ${escapeHtml([pb.fuelType, pb.fuelNorms, pb.color].filter(Boolean).join(" · ") || "N/A")}`,
      `📆 <b>Policy Expiry:</b> <code>${escapeHtml(pb.policyExpiryDate || "N/A")}</code>${pb.isPolicyExpired ? ` (Expired: ${escapeHtml(pb.isPolicyExpired)})` : ""}`,
      `</blockquote>`
    );
  }
  if (d.rtoAddress || d.rtoPhone) {
    lines.push(`<blockquote>📍 <b>RTO Office:</b> ${escapeHtml(d.rtoAddress || d.rtoCity || "N/A")}${d.rtoPhone ? `\n☎️ <code>${escapeHtml(d.rtoPhone)}</code>` : ""}</blockquote>`);
  }
  if (d.challanInfo?.checked) {
    const chLines = (d.challanInfo.challans || []).slice(0, 5).map((c, i) => `${i + 1}. <code>${escapeHtml(c.challanNumber || "Challan")}</code> ${c.amount || ""} (${escapeHtml(c.status || "—")}) — ${escapeHtml(truncateSafe(c.offence || "", 70))}`);
    lines.push(`<blockquote expandable>🚨 <b>e-Challan Check:</b> ${challanCount === 0 ? "✅ 0 Pending Challans" : escapeHtml(d.challanInfo.summaryText || `${challanCount ?? 0} found`)}${chLines.length ? `\n${chLines.join("\n")}` : ""}</blockquote>`);
  }
  lines.push(`⚡ <i>Fetched in ${res.executionTimeMs}ms${res.cached ? " · Cached" : ""}</i>`);

  return {
    html: lines.join("\n"),
    replyMarkup: {
      inline_keyboard: [
        [
          { text: "🔄 Refresh /rc", callback_data: `cmd:/rc ${d.registrationNumber}` },
          { text: "⚡ Direct /vehforced", callback_data: `cmd:/vehforced ${d.registrationNumber}` },
        ],
      ],
    },
  };
}

export function formatInstaCaptionAndFollowup(res) {
  const d = res.data;
  const verifiedBadge = d.isVerified ? " ☑️" : "";
  const privacyBadge = d.isPrivate ? "🔒 Private" : "🔓 Public";
  const header = [
    `📸 <b>INSTAGRAM PROFILE</b>`,
    `<b>${escapeHtml(d.fullName || `@${d.username}`)}</b>${verifiedBadge}  ·  <a href="${escapeAttr(d.profileUrl)}">@${escapeHtml(d.username)}</a>`,
    `<blockquote>${privacyBadge}${d.category ? ` · <i>${escapeHtml(d.category)}</i>` : ""}${d.id ? ` · ID: <code>${escapeHtml(d.id)}</code>` : ""}`,
    `👥 <b>Followers:</b> <code>${formatNum(d.followers)}</code>  ·  <b>Following:</b> <code>${formatNum(d.following)}</code>`,
    `🖼️ <b>Posts:</b> <code>${formatNum(d.postCount)}</code>  ·  <b>Story:</b> ${d.hasPublicStory === true ? "🟢 Active" : d.hasPublicStory === false ? "⚪ None" : "❓ Unknown"}</blockquote>`,
  ];
  if (d.biography) header.push(`<blockquote>📝 <i>${escapeHtml(truncateSafe(d.biography, 450))}</i></blockquote>`);
  if (d.externalUrl) header.push(`🔗 <a href="${escapeAttr(d.externalUrl)}">${escapeHtml(d.externalUrl)}</a>`);

  const caption = truncateSafe([...header, `⚡ <i>${res.executionTimeMs}ms</i>`].join("\n"), 1000);
  const fullLines = [...header];
  if (Array.isArray(d.recentPosts) && d.recentPosts.length > 0) {
    const postLines = d.recentPosts.slice(0, 5).map((p, i) => {
      const cap = p.caption ? escapeHtml(truncateSafe(p.caption.replace(/\s+/g, " "), 70)) : "No caption";
      const stats = [p.likes !== null ? `❤️ ${formatNum(p.likes)}` : null, p.comments !== null ? `💬 ${formatNum(p.comments)}` : null].filter(Boolean).join(" ");
      return `${i + 1}. ${p.isVideo ? "🎬" : "🖼️"} <a href="${escapeAttr(p.postUrl)}">${cap}</a>${stats ? ` (${stats})` : ""}`;
    });
    fullLines.push(`<blockquote expandable>🎞️ <b>Recent Public Posts (${d.recentPosts.length})</b>\n${postLines.join("\n")}</blockquote>`);
  }
  fullLines.push(`⚡ <i>${res.executionTimeMs}ms</i>`);
  return {
    caption,
    fullHtml: fullLines.join("\n"),
    replyMarkup: {
      inline_keyboard: [
        [
          { text: "🌐 Open on Instagram", url: d.profileUrl || `https://www.instagram.com/${d.username}/` },
          { text: "🔄 Refresh", callback_data: `cmd:/insta ${d.username}` },
        ],
      ],
    },
  };
}

export function formatGstHtml(res) {
  const d = res.data;
  const tp = d.taxpayerDetails;
  const merge = d.mergeInfo;
  const probes = d.sourceResponses || [];
  const isActive = /active/i.test(tp?.registrationStatus || "");
  const lines = [
    `🏢 <b>GSTIN TAXPAYER DOSSIER</b>`,
    `<code>${escapeHtml(d.gstin)}</code>  ·  PAN: <code>${escapeHtml(tp?.pan || d.structuralInfo?.pan || "")}</code>`,
    ``,
    `<blockquote>📛 <b>Legal Name:</b> <b>${escapeHtml(tp?.legalName || "N/A")}</b>`,
    ...(tp?.tradeName && tp.tradeName !== tp?.legalName ? [`🏷️ <b>Trade Name:</b> ${escapeHtml(tp.tradeName)}`] : []),
    `${isActive ? "🟢" : "🟡"} <b>Status:</b> <b>${escapeHtml(tp?.registrationStatus || "Unknown")}</b>`,
    `⚖️ <b>Entity:</b> ${escapeHtml(tp?.entityType || d.structuralInfo?.entityType || "N/A")}`,
    `📋 <b>Reg Type:</b> ${escapeHtml(tp?.registrationType || "N/A")}`,
    `📅 <b>Reg Date:</b> <code>${escapeHtml(tp?.registrationDate || "N/A")}</code>${tp?.cancellationDate ? ` · Cancelled: <code>${escapeHtml(tp.cancellationDate)}</code>` : ""}`,
    `🗺️ <b>State:</b> ${escapeHtml(tp?.state || d.structuralInfo?.stateName || "N/A")} (<code>${escapeHtml(d.structuralInfo?.stateCode || "")}</code>)${tp?.pincode ? ` · PIN: <code>${escapeHtml(tp.pincode)}</code>` : ""}`,
    `🏛️ <b>Dept / Juris:</b> ${escapeHtml([tp?.departmentCode, tp?.jurisdiction].filter(Boolean).join(" · ") || "N/A")}</blockquote>`,
  ];
  if (tp?.address) lines.push(`<blockquote>📍 <b>Principal Address:</b>\n${escapeHtml(tp.address)}</blockquote>`);
  if (tp?.natureOfBusiness?.length) {
    lines.push(`<blockquote expandable>💼 <b>Nature of Business (${tp.natureOfBusiness.length}):</b>\n• ${tp.natureOfBusiness.map(escapeHtml).join("\n• ")}</blockquote>`);
  }
  if (probes.length > 0) {
    const probeRows = probes.map((p) => `${p.status === "ok" ? "✅" : p.status === "not_found" ? "⚠️" : "❌"} <code>${escapeHtml(p.site)}</code> — ${escapeHtml(p.status)} (<code>${p.durationMs}ms</code>)`);
    const headerNote = merge ? `Merged from ${merge.mergedFromCount}/${merge.sourcesQueried.length} sites${merge.captchaFree ? " · CAPTCHA-free" : ""}` : "Source Breakdown";
    lines.push(`<blockquote expandable>🔀 <b>${escapeHtml(headerNote)}</b>\n${probeRows.join("\n")}</blockquote>`);
  }
  lines.push(`⚡ <i>Completed in ${res.executionTimeMs}ms</i>`);
  const buttons = tp?.pincode
    ? [[{ text: `📍 Check PIN ${tp.pincode}`, callback_data: `cmd:/pin ${tp.pincode}` }, { text: "🔄 Refresh GST", callback_data: `cmd:/gst ${d.gstin}` }]]
    : [[{ text: "🔄 Refresh GST", callback_data: `cmd:/gst ${d.gstin}` }]];
  return { html: lines.join("\n"), replyMarkup: { inline_keyboard: buttons } };
}

export function formatVoterRecordHtml(res) {
  const rec = res.data?.electoralRecord;
  if (!rec) return formatErrorMessage("Voter Lookup", "/voter", res.error || "No record returned");
  const lines = [
    `🗳️ <b>ECI ELECTORAL ROLL RECORD</b>`,
    `<code>${escapeHtml(rec.epicNumber || res.data?.epicNumber)}</code>  ·  🟢 <b>Verified Official ECI</b>`,
    ``,
    `<blockquote>👤 <b>Full Name:</b> <b>${escapeHtml(rec.fullName || "N/A")}</b>`,
    ...(rec.fullNameRegional ? [`🔤 <b>Regional:</b> ${escapeHtml(rec.fullNameRegional)}`] : []),
    `👪 <b>Relation (${escapeHtml(rec.relationType || "Rel")}):</b> ${escapeHtml(rec.relationName || "N/A")}`,
    `🎂 <b>Age / Gender:</b> ${escapeHtml(rec.age ?? "N/A")} · ${escapeHtml(rec.gender || "N/A")}</blockquote>`,
    ``,
    `<blockquote>🗺️ <b>State:</b> ${escapeHtml(rec.stateName || "N/A")} ${rec.stateCode ? `(<code>${escapeHtml(rec.stateCode)}</code>)` : ""}`,
    `🏙️ <b>District:</b> ${escapeHtml(rec.districtName || "N/A")}`,
    `🏛️ <b>Assembly:</b> ${escapeHtml(rec.assemblyConstituency || "N/A")} ${rec.assemblyConstituencyNo ? `(#${escapeHtml(rec.assemblyConstituencyNo)})` : ""}`,
    `🇮🇳 <b>Parliamentary:</b> ${escapeHtml(rec.parliamentaryConstituency || "N/A")}`,
    `📄 <b>Part / Serial:</b> Part ${escapeHtml(rec.partNumber || "N/A")}${rec.partName ? ` (${escapeHtml(rec.partName)})` : ""} · Serial <code>${escapeHtml(rec.serialNumberInPart ?? "N/A")}</code></blockquote>`,
  ];
  if (rec.pollingStation) lines.push(`<blockquote>📍 <b>Polling Station:</b>\n${escapeHtml(rec.pollingStation)}</blockquote>`);
  lines.push(`⚡ <i>Retrieved live from ECI in ${res.executionTimeMs}ms</i>`);
  return lines.join("\n");
}

export function formatIfscHtml(res) {
  const d = res.data;
  const rails = [
    d.services?.neft ? "✅ NEFT" : "❌ NEFT",
    d.services?.rtgs ? "✅ RTGS" : "❌ RTGS",
    d.services?.imps ? "✅ IMPS" : "❌ IMPS",
    d.services?.upi ? "✅ UPI" : "❌ UPI",
  ].join("  ·  ");
  return [
    `🏦 <b>IFSC BANK DIRECTORY</b>`,
    `<b>${escapeHtml(d.bank)}</b>  ·  <code>${escapeHtml(d.ifsc)}</code>`,
    ``,
    `<blockquote>🏬 <b>Branch:</b> ${escapeHtml(d.branch)}`,
    `📍 <b>Location:</b> ${escapeHtml([d.city, d.district, d.state].filter(Boolean).join(", ") || "N/A")}`,
    `🔢 <b>MICR:</b> <code>${escapeHtml(d.micr || "N/A")}</code>  ·  <b>SWIFT:</b> <code>${escapeHtml(d.swift || "N/A")}</code>`,
    `☎️ <b>Contact:</b> <code>${escapeHtml(d.contact || "N/A")}</code></blockquote>`,
    ...(d.address ? [`<blockquote>📫 <b>Address:</b>\n${escapeHtml(d.address)}</blockquote>`] : []),
    `<blockquote>💳 <b>Rails:</b> ${rails}</blockquote>`,
    `⚡ <i>${res.executionTimeMs}ms</i>`,
  ].join("\n");
}

export function formatPincodeHtml(res) {
  const d = res.data;
  const poLines = (d.postOffices || []).slice(0, 12).map((po, idx) => `${idx + 1}. <b>${escapeHtml(po.name)}</b> (<code>${escapeHtml(po.pincode)}</code>) — ${escapeHtml(po.branchType)} · ${escapeHtml(po.deliveryStatus)}`);
  return [
    `📍 <b>INDIA POST PIN DIRECTORY</b>`,
    `<code>${escapeHtml(d.pincode || d.query)}</code>  ·  <b>${d.totalPostOffices}</b> Post Offices`,
    ``,
    `<blockquote>🏙️ <b>District:</b> ${escapeHtml(d.district || "N/A")}`,
    `🗺️ <b>State:</b> ${escapeHtml(d.state || "N/A")}`,
    `🏛️ <b>Division / Region:</b> ${escapeHtml([d.division, d.region].filter(Boolean).join(" · ") || "N/A")}`,
    `📮 <b>Circle:</b> ${escapeHtml(d.circle || "N/A")}</blockquote>`,
    ...(poLines.length ? [`<blockquote expandable>🏢 <b>Post Offices (${Math.min(12, d.postOffices.length)} of ${d.totalPostOffices}):</b>\n${poLines.join("\n")}</blockquote>`] : []),
    `⚡ <i>${res.executionTimeMs}ms</i>`,
  ].join("\n");
}

export function formatWeatherHtml(res) {
  const d = res.data;
  const loc = [d.location?.name, d.location?.admin1, d.location?.country].filter(Boolean).join(", ");
  const forecast = (d.dailyForecast || []).slice(0, 7).map((day) => {
    const rain = day.rainProbabilityPercent !== null ? ` · 🌧️ ${day.rainProbabilityPercent}%` : "";
    return `• <code>${escapeHtml(day.date)}</code>: <b>${Number(day.tempMinC).toFixed(1)}°–${Number(day.tempMaxC).toFixed(1)}°C</b> · ${escapeHtml(day.condition || "—")}${rain}`;
  });
  return [
    `🌦️ <b>LIVE WEATHER &amp; FORECAST</b>`,
    `<b>${escapeHtml(loc)}</b>`,
    ``,
    `<blockquote>🌡️ <b>Temperature:</b> <b>${Number(d.current?.temperatureC || 0).toFixed(1)}°C</b> (Feels like ${Number(d.current?.feelsLikeC || 0).toFixed(1)}°C)`,
    `☁️ <b>Condition:</b> ${escapeHtml(d.current?.condition || "N/A")}`,
    `💧 <b>Humidity:</b> <code>${d.current?.humidityPercent ?? "N/A"}%</code>  ·  💨 <b>Wind:</b> <code>${d.current?.windSpeedKmh ?? "N/A"} km/h</code>`,
    `🌧️ <b>Precipitation:</b> <code>${d.current?.precipitationMm ?? 0} mm</code>  ·  🧭 <code>${Number(d.location?.latitude || 0).toFixed(2)}, ${Number(d.location?.longitude || 0).toFixed(2)}</code></blockquote>`,
    ...(forecast.length ? [`<blockquote expandable>📅 <b>7-Day Forecast:</b>\n${forecast.join("\n")}</blockquote>`] : []),
    `⚡ <i>${res.executionTimeMs}ms</i>`,
  ].join("\n");
}

export function formatSnapchatHtml(res) {
  const d = res.data;
  const lines = [
    `👻 <b>SNAPCHAT PUBLIC PROFILE</b>`,
    `<b>${escapeHtml(d.displayName || `@${d.username}`)}</b>${d.verified ? " ☑️" : ""}  ·  <a href="${escapeAttr(d.profileUrl)}">@${escapeHtml(d.username)}</a>`,
    ``,
    `<blockquote>👥 <b>Subscribers:</b> <code>${escapeHtml(d.subscriberCount || "Hidden")}</code>`,
    `🏷️ <b>Category:</b> ${escapeHtml([d.category, d.subcategory, d.publisherType].filter(Boolean).join(" · ") || "Standard User")}`,
    `📍 <b>Location:</b> ${escapeHtml(d.address || "N/A")}`,
    `🎞️ <b>Content:</b> ${d.spotlightVideos?.length || 0} Spotlight · ${d.curatedHighlights?.length || 0} Highlights · ${d.lenses?.length || 0} Lenses</blockquote>`,
  ];
  if (d.bio) lines.push(`<blockquote>📝 <i>${escapeHtml(truncateSafe(d.bio, 400))}</i></blockquote>`);
  if (Array.isArray(d.spotlightVideos) && d.spotlightVideos.length > 0) {
    const spRows = d.spotlightVideos.slice(0, 5).map((v, i) => {
      const lbl = escapeHtml(truncateSafe(v.title || v.description || `Spotlight #${i + 1}`, 70));
      const meta = [v.viewCount !== null ? `👁️ ${formatNum(v.viewCount)}` : null, v.uploadDate || null].filter(Boolean).join(" · ");
      return `${i + 1}. ${v.videoUrl ? `<a href="${escapeAttr(v.videoUrl)}">${lbl}</a>` : lbl}${meta ? ` (${meta})` : ""}`;
    });
    lines.push(`<blockquote expandable>🎬 <b>Spotlight Videos (${d.spotlightVideos.length}):</b>\n${spRows.join("\n")}</blockquote>`);
  }
  if (Array.isArray(d.curatedHighlights) && d.curatedHighlights.length > 0) {
    const hlRows = d.curatedHighlights.slice(0, 6).map((h) => `• <b>${escapeHtml(h.title || "Highlight")}</b> (${h.snapCount} snaps)`);
    lines.push(`<blockquote expandable>✨ <b>Curated Highlights:</b>\n${hlRows.join("\n")}</blockquote>`);
  }
  if (Array.isArray(d.lenses) && d.lenses.length > 0) {
    lines.push(`<blockquote expandable>🪄 <b>Lenses (${d.lenses.length}):</b> ${d.lenses.map((l) => escapeHtml(l.name)).join(", ")}</blockquote>`);
  }
  if (d.website) lines.push(`🔗 <a href="${escapeAttr(d.website.startsWith("http") ? d.website : `https://${d.website}`)}">${escapeHtml(d.website)}</a>`);
  lines.push(`⚡ <i>${res.executionTimeMs}ms</i>`);
  return { html: lines.join("\n"), replyMarkup: { inline_keyboard: [[{ text: "👻 Open Snapchat", url: d.profileUrl || `https://www.snapchat.com/add/${d.username}` }]] } };
}

export function formatGithubHtml(res) {
  const d = res.data;
  if (d.mode === "repo" && d.repository) {
    const r = d.repository;
    return {
      html: [
        `🐙 <b>GITHUB REPOSITORY</b>`,
        `<a href="${escapeAttr(r.url)}"><b>${escapeHtml(r.fullName)}</b></a>`,
        ``,
        ...(r.description ? [`<blockquote>📝 <i>${escapeHtml(r.description)}</i></blockquote>`] : []),
        `<blockquote>⭐ <b>Stars:</b> <code>${formatNum(r.stars)}</code>  ·  🍴 <b>Forks:</b> <code>${formatNum(r.forks)}</code>  ·  🐛 <b>Issues:</b> <code>${formatNum(r.openIssues)}</code>`,
        `💻 <b>Language:</b> ${escapeHtml(r.language || "N/A")}  ·  ⚖️ <b>License:</b> ${escapeHtml(r.license || "None")}`,
        `🌿 <b>Branch:</b> <code>${escapeHtml(r.defaultBranch || "main")}</code></blockquote>`,
        `⚡ <i>${res.executionTimeMs}ms</i>`,
      ].join("\n"),
      replyMarkup: { inline_keyboard: [[{ text: "🐙 Open Repo", url: r.url }]] },
    };
  }
  const p = d.profile;
  const repos = (d.repositories || []).slice(0, 6).map((repo, idx) => `${idx + 1}. <a href="${escapeAttr(repo.url)}"><b>${escapeHtml(repo.name)}</b></a> (${escapeHtml(repo.language || "—")}) — ⭐ ${formatNum(repo.stars)}`);
  return {
    html: [
      `🐙 <b>GITHUB PROFILE</b>`,
      `<b>${escapeHtml(p.name || p.username)}</b>  ·  <a href="${escapeAttr(p.profileUrl)}">@${escapeHtml(p.username)}</a>`,
      ``,
      ...(p.bio ? [`<blockquote>📝 <i>${escapeHtml(p.bio)}</i></blockquote>`] : []),
      `<blockquote>👥 <b>Followers:</b> <code>${formatNum(p.followers)}</code>  ·  <b>Following:</b> <code>${formatNum(p.following)}</code>`,
      `📦 <b>Repos:</b> <code>${formatNum(p.publicRepos)}</code>  ·  <b>Gists:</b> <code>${formatNum(p.publicGists)}</code>`,
      `🏢 <b>Company:</b> ${escapeHtml(p.company || "N/A")}  ·  📍 <b>Location:</b> ${escapeHtml(p.location || "N/A")}`,
      `📅 <b>Joined:</b> <code>${escapeHtml(String(p.createdAt || "").slice(0, 10))}</code></blockquote>`,
      ...(repos.length ? [`<blockquote expandable>⭐ <b>Top Repositories:</b>\n${repos.join("\n")}</blockquote>`] : []),
      `⚡ <i>${res.executionTimeMs}ms</i>`,
    ].join("\n"),
    replyMarkup: { inline_keyboard: [[{ text: "🐙 Open GitHub", url: p.profileUrl }]] },
  };
}

export function formatPlaystoreHtml(res) {
  const d = res.data;
  const apps = (d.apps || []).slice(0, 6);
  if (!apps.length) return `📱 <b>GOOGLE PLAY STORE</b>\n<blockquote>No apps found matching <code>${escapeHtml(d.query)}</code>.</blockquote>`;
  const blocks = apps.map((app, i) => {
    const rating = app.rating !== null ? `⭐ ${app.rating}` : app.ratingText || "Unrated";
    return `<blockquote>${i + 1}. <a href="${escapeAttr(app.url)}"><b>${escapeHtml(app.name)}</b></a>\n👨‍💻 ${escapeHtml(app.developer || "Unknown")} · <code>${escapeHtml(app.packageId)}</code>\n${rating} · 💰 ${escapeHtml(app.price || "Free")} · 📥 ${escapeHtml(app.installs || "—")}</blockquote>`;
  });
  return [`📱 <b>PLAY STORE SEARCH</b>  ·  <code>${escapeHtml(d.query)}</code>`, ``, ...blocks, `⚡ <i>Found ${d.totalResults} apps in ${res.executionTimeMs}ms</i>`].join("\n");
}

export function formatWhoisHtml(res) {
  const d = res.data;
  return [
    `🌍 <b>WHOIS / RDAP INTELLIGENCE</b>`,
    `<code>${escapeHtml(d.normalizedTarget)}</code>  ·  ${escapeHtml(String(d.targetType || "").toUpperCase())}`,
    ``,
    `<blockquote>🏢 <b>Registrar:</b> ${escapeHtml(d.registrar || "N/A")}`,
    `🏛️ <b>Org / Country:</b> ${escapeHtml([d.organization, d.country].filter(Boolean).join(" · ") || "N/A")}`,
    `📅 <b>Created:</b> <code>${escapeHtml(d.createdAt || "N/A")}</code>`,
    `⏳ <b>Expires:</b> <code>${escapeHtml(d.expiresAt || "N/A")}</code>`,
    `🔐 <b>DNSSEC:</b> ${escapeHtml(d.dnssec || "N/A")}${d.cidr ? ` · <b>CIDR:</b> <code>${escapeHtml(d.cidr)}</code>` : ""}</blockquote>`,
    ...(d.nameservers?.length ? [`<blockquote expandable>🛰️ <b>Nameservers (${d.nameservers.length}):</b>\n${d.nameservers.map((n) => `• <code>${escapeHtml(n)}</code>`).join("\n")}</blockquote>`] : []),
    `⚡ <i>${res.executionTimeMs}ms</i>`,
  ].join("\n");
}

export function formatDnsHtml(res) {
  const d = res.data;
  const es = d.emailSecurity || {};
  return [
    `📡 <b>DNS &amp; MAIL SECURITY AUDIT</b>`,
    `<code>${escapeHtml(d.domain)}</code>${d.dohVerified ? "  ·  ✅ DoH Verified" : ""}`,
    ``,
    `<blockquote>🌐 <b>A (IPv4):</b> ${d.a?.length ? d.a.map((x) => `<code>${escapeHtml(x)}</code>`).join(", ") : "None"}`,
    `🧬 <b>AAAA (IPv6):</b> ${d.aaaa?.length ? d.aaaa.slice(0, 3).map((x) => `<code>${escapeHtml(x)}</code>`).join(", ") : "None"}`,
    `🛰️ <b>NS:</b> ${d.ns?.length ? d.ns.slice(0, 4).map((x) => `<code>${escapeHtml(x)}</code>`).join(", ") : "None"}</blockquote>`,
    `<blockquote>📧 <b>Mail Provider:</b> ${escapeHtml(es.mailProvider || "None")}`,
    `🛡️ <b>SPF:</b> ${es.hasSpf ? "✅ Configured" : "❌ Missing"}  ·  <b>DMARC:</b> ${es.hasDmarc ? `✅ ${escapeHtml(es.dmarcPolicy || "present")}` : "❌ Missing"}</blockquote>`,
    ...(d.mx?.length ? [`<blockquote expandable>📬 <b>MX Records:</b>\n${d.mx.map((m) => `• [${m.priority}] <code>${escapeHtml(m.exchange)}</code>`).join("\n")}</blockquote>`] : []),
    `⚡ <i>${res.executionTimeMs}ms</i>`,
  ].join("\n");
}

export function formatIpInfoHtml(res) {
  const d = res.data;
  const loc = [d.city, d.region, d.country].filter(Boolean).join(", ");
  return [
    `🧭 <b>IP GEOLOCATION &amp; ASN</b>`,
    `<code>${escapeHtml(d.resolvedIp)}</code> (${escapeHtml(d.ipVersion)})`,
    ``,
    `<blockquote>📍 <b>Location:</b> ${escapeHtml(loc || "N/A")}${d.postal ? ` (${escapeHtml(d.postal)})` : ""}`,
    `🏢 <b>ASN / ISP:</b> <code>${escapeHtml(d.asn || "N/A")}</code> · ${escapeHtml(d.isp || "N/A")}`,
    `🏛️ <b>Org:</b> ${escapeHtml(d.organization || "N/A")}`,
    `🕒 <b>Timezone:</b> ${escapeHtml(d.timezone || "N/A")}</blockquote>`,
    `⚡ <i>${res.executionTimeMs}ms</i>`,
  ].join("\n");
}

export function formatSslHtml(res) {
  const d = res.data;
  return [
    `🔐 <b>TLS / SSL CERTIFICATE INSPECTOR</b>`,
    `<code>${escapeHtml(d.host)}:${d.port}</code>  ·  ${d.authorized && !d.isExpired ? "🟢 Trusted" : "🔴 Untrusted/Expired"}`,
    ``,
    `<blockquote>📜 <b>Subject:</b> ${escapeHtml(d.subject?.CN || d.host)}`,
    `🏛️ <b>Issuer:</b> ${escapeHtml(d.issuer?.O || d.issuer?.CN || "Unknown")}`,
    `🔒 <b>Protocol / Cipher:</b> <code>${escapeHtml(d.protocol || "N/A")}</code> · <code>${escapeHtml(d.cipher?.name || "N/A")}</code>`,
    `📅 <b>Valid:</b> <code>${escapeHtml(d.validFrom || "N/A")}</code> → <code>${escapeHtml(d.validTo || "N/A")}</code>`,
    `⏳ <b>Days Remaining:</b> <b>${d.daysRemaining ?? "N/A"}</b> days</blockquote>`,
    ...(d.subjectAltNames?.length ? [`<blockquote expandable>🌐 <b>SANs (${d.subjectAltNames.length}):</b>\n${d.subjectAltNames.slice(0, 20).map((s) => `• <code>${escapeHtml(s)}</code>`).join("\n")}</blockquote>`] : []),
    `⚡ <i>${res.executionTimeMs}ms</i>`,
  ].join("\n");
}

export function formatEmailCheckHtml(res) {
  const d = res.data;
  return [
    `📧 <b>EMAIL OSINT &amp; DELIVERABILITY</b>`,
    `<code>${escapeHtml(d.email)}</code>`,
    ``,
    `<blockquote>📬 <b>MX Deliverable:</b> ${d.deliverableMx ? "✅ Yes" : "❌ No"} (${escapeHtml(d.mailProvider || "Unknown")})`,
    `🗑️ <b>Disposable:</b> ${d.isDisposable ? "⚠️ Disposable" : "✅ Clean"} · <b>Type:</b> ${d.isFreeProvider ? "Free Webmail" : "Custom / Org Domain"}`,
    `🛡️ <b>SPF:</b> ${d.hasSpf ? "✅" : "❌"} · <b>DMARC:</b> ${d.hasDmarc ? "✅" : "❌"}`,
    `👤 <b>Gravatar:</b> ${d.gravatar?.hasProfile ? `✅ <a href="${escapeAttr(d.gravatar.profileUrl || d.gravatar.avatarUrl)}">${escapeHtml(d.gravatar.displayName || "Profile Found")}</a>` : "⚪ No public profile"}</blockquote>`,
    `⚡ <i>${res.executionTimeMs}ms</i>`,
  ].join("\n");
}

export function formatUsernameHtml(res) {
  const d = res.data;
  const rows = (d.profiles || []).map((p) => p.found ? `✅ <a href="${escapeAttr(p.profileUrl)}"><b>${escapeHtml(p.platform)}</b></a>${p.details ? ` — ${escapeHtml(p.details)}` : ""}` : `⚪ ${escapeHtml(p.platform)} — Not found`);
  return [
    `🕵️ <b>USERNAME OSINT HUNTER</b>`,
    `Handle: <code>@${escapeHtml(d.username)}</code>  ·  Found on <b>${d.foundCount}/${d.checkedCount}</b> platforms`,
    ``,
    `<blockquote expandable>${rows.join("\n")}</blockquote>`,
    `⚡ <i>${res.executionTimeMs}ms</i>`,
  ].join("\n");
}

export function formatSubdomainsHtml(res) {
  const d = res.data;
  return [
    `🌐 <b>CT SUBDOMAINS &amp; WAYBACK OSINT</b>`,
    `<code>${escapeHtml(d.domain)}</code>  ·  <b>${d.totalSubdomains}</b> subdomains`,
    ``,
    `<blockquote expandable>🔎 <b>Discovered Subdomains (${Math.min(25, (d.subdomains || []).length)} of ${d.totalSubdomains}):</b>\n${(d.subdomains || []).slice(0, 25).map((s) => `• <code>${escapeHtml(s)}</code>`).join("\n") || "None"}</blockquote>`,
    `⚡ <i>${res.executionTimeMs}ms</i>`,
  ].join("\n");
}

export function formatWebMetaHtml(res) {
  const d = res.data;
  const rc = d.readableContent;
  return [
    `🔗 <b>WEB SCRAPER &amp; ARTICLE READER</b>`,
    `<a href="${escapeAttr(d.finalUrl)}"><b>${escapeHtml(d.title || d.finalUrl)}</b></a>`,
    ``,
    `<blockquote>🌐 <b>Final URL:</b> <code>${escapeHtml(d.finalUrl)}</code> (HTTP ${d.httpStatus})`,
    `🔀 <b>Redirects:</b> ${d.wasRedirected ? `Yes (${d.redirectHops?.length || 1} hops)` : "Direct"}`,
    ...(d.description ? [`📝 <b>Description:</b> <i>${escapeHtml(truncateSafe(d.description, 260))}</i>`] : []),
    `⚙️ <b>Tech Stack:</b> ${d.techStack?.length ? escapeHtml(d.techStack.join(", ")) : "Not detected"}</blockquote>`,
    ...(rc?.articleText ? [`<blockquote expandable>📄 <b>Extracted Page Content:</b>\n${escapeHtml(truncateSafe(rc.articleText, 1200))}</blockquote>`] : []),
    `⚡ <i>${res.executionTimeMs}ms</i>`,
  ].join("\n");
}

export function formatYoutubeHtml(res) {
  const d = res.data;
  if (d.mode === "video" && d.video) {
    const v = d.video;
    return [
      `▶️ <b>YOUTUBE VIDEO</b>`,
      `<a href="${escapeAttr(v.url)}"><b>${escapeHtml(v.title)}</b></a>`,
      ``,
      `<blockquote>📺 <b>Channel:</b> ${escapeHtml(v.channelName || "N/A")}`,
      `👁️ <b>Views:</b> <code>${formatNum(v.views)}</code>  ·  ⏱️ <b>Duration:</b> <code>${escapeHtml(v.durationFormatted || "Live")}</code>`,
      `📅 <b>Published:</b> <code>${escapeHtml(v.publishDate || "N/A")}</code></blockquote>`,
      ...(v.chapters?.length ? [`<blockquote expandable>📑 <b>Chapters (${v.chapters.length}):</b>\n${v.chapters.slice(0, 10).map((c) => `• <code>${escapeHtml(c.timestamp)}</code> ${escapeHtml(c.title)}`).join("\n")}</blockquote>`] : []),
      ...(v.transcriptExcerpt ? [`<blockquote expandable>💬 <b>Captions Transcript:</b>\n${escapeHtml(truncateSafe(v.transcriptExcerpt, 1100))}</blockquote>`] : []),
      ...(v.description ? [`<blockquote expandable>📝 <b>Description:</b>\n${escapeHtml(truncateSafe(v.description, 450))}</blockquote>`] : []),
      `⚡ <i>${res.executionTimeMs}ms</i>`,
    ].join("\n");
  }
  if (d.mode === "channel" && d.channel) {
    const c = d.channel;
    const recVids = (c.recentVideos || []).slice(0, 6).map((rv, i) => `${i + 1}. <a href="${escapeAttr(rv.url)}"><b>${escapeHtml(rv.title)}</b></a> (${escapeHtml([rv.durationText, rv.viewsText, rv.publishedText].filter(Boolean).join(" · "))})`);
    return [
      `📺 <b>YOUTUBE CHANNEL</b>`,
      `<a href="${escapeAttr(c.channelUrl)}"><b>${escapeHtml(c.title)}</b></a>  ·  <code>${escapeHtml(c.handle || c.channelId || "")}</code>`,
      ``,
      `<blockquote>👥 <b>Subscribers:</b> <code>${escapeHtml(c.subscribersText || "Hidden")}</code>`,
      `🎞️ <b>Videos:</b> <code>${escapeHtml(c.videosCountText || "N/A")}</code></blockquote>`,
      ...(recVids.length ? [`<blockquote expandable>🎬 <b>Recent Uploads (${c.recentVideos.length}):</b>\n${recVids.join("\n")}</blockquote>`] : []),
      `⚡ <i>${res.executionTimeMs}ms</i>`,
    ].join("\n");
  }
  const items = (d.searchResults || []).slice(0, 6).map((s, i) => `${i + 1}. <a href="${escapeAttr(s.url)}"><b>${escapeHtml(s.title)}</b></a>\n   📺 ${escapeHtml(s.channelName || "—")} · ⏱️ ${escapeHtml(s.durationText || "—")} · 👁️ ${escapeHtml(s.viewsText || "—")}`);
  return [`▶️ <b>YOUTUBE SEARCH</b>  ·  <code>${escapeHtml(d.query)}</code>`, ``, `<blockquote expandable>${items.join("\n\n") || "No results"}</blockquote>`, `⚡ <i>${res.executionTimeMs}ms</i>`].join("\n");
}

export function formatWikiHtml(res) {
  const d = res.data;
  const bodyText = d.fullExtract || d.extract || "";
  return [
    `📚 <b>WIKIPEDIA ENCYCLOPEDIA</b>`,
    `<a href="${escapeAttr(d.pageUrl)}"><b>${escapeHtml(d.title)}</b></a>${d.description ? ` — <i>${escapeHtml(d.description)}</i>` : ""}`,
    ``,
    `<blockquote>${escapeHtml(truncateSafe(bodyText, 2400))}</blockquote>`,
    ...(d.categories?.length ? [`<blockquote>🏷️ <b>Categories:</b> ${d.categories.slice(0, 6).map(escapeHtml).join(" · ")}</blockquote>`] : []),
    `⚡ <i>${res.executionTimeMs}ms</i>`,
  ].join("\n");
}

export function formatNewsHtml(res) {
  const d = res.data;
  const rows = (d.articles || []).slice(0, 6).map((a, i) => {
    const meta = [a.publisher, a.author, a.category].filter(Boolean).join(" · ");
    const story = truncateSafe(a.summary || a.contentExcerpt || a.excerpt || "", 300);
    return `<blockquote>${i + 1}. <a href="${escapeAttr(a.link)}"><b>${escapeHtml(a.title)}</b></a>${meta ? `\n🗞️ <i>${escapeHtml(meta)}</i>` : ""}${story ? `\n${escapeHtml(story)}` : ""}</blockquote>`;
  });
  return [`📰 <b>LIVE NEWS READER</b>  ·  <code>${escapeHtml(d.query)}</code>`, ``, ...(rows.length ? rows : [`<blockquote>No articles found</blockquote>`]), `⚡ <i>${d.totalArticles} stories · ${res.executionTimeMs}ms</i>`].join("\n");
}

export function formatPkgHtml(res) {
  const d = res.data;
  return [
    `📦 <b>PACKAGE INSPECTOR (${escapeHtml(String(d.registry || "PKG").toUpperCase())})</b>`,
    `<a href="${escapeAttr(d.registryUrl)}"><b>${escapeHtml(d.name)}</b></a>  ·  <code>v${escapeHtml(d.version || "latest")}</code>`,
    ``,
    `<blockquote>📝 ${escapeHtml(d.description || "No description")}`,
    `⚖️ <b>License:</b> ${escapeHtml(d.license || "N/A")} · 📥 <b>Weekly DL:</b> <code>${formatNum(d.weeklyDownloads)}</code>`,
    `💻 <b>Install:</b> <code>${escapeHtml(d.installCommand)}</code></blockquote>`,
    `⚡ <i>${res.executionTimeMs}ms</i>`,
  ].join("\n");
}

export function formatCurrencyHtml(res) {
  const d = res.data;
  const matrix = Object.entries(d.majorRates || {}).slice(0, 8).map(([code, val]) => `• <code>${escapeHtml(code)}</code>: <b>${escapeHtml(String(val))}</b>`).join("\n");
  return [
    `💱 <b>CURRENCY EXCHANGE CONVERTER</b>`,
    `<b>${d.amount} ${escapeHtml(d.from)} = ${d.convertedAmount} ${escapeHtml(d.to)}</b>`,
    ``,
    `<blockquote>📈 <b>Spot Rate:</b> <code>1 ${escapeHtml(d.from)} = ${d.rate} ${escapeHtml(d.to)}</code>`,
    ...(d.lastUpdatedUtc ? [`🕒 <b>Updated:</b> ${escapeHtml(d.lastUpdatedUtc)}`] : []),
    `</blockquote>`,
    `<blockquote expandable>🌐 <b>Converted Matrix (${d.amount} ${escapeHtml(d.from)}):</b>\n${matrix}</blockquote>`,
    `⚡ <i>${res.executionTimeMs}ms</i>`,
  ].join("\n");
}

export function formatCryptoHtml(res) {
  const d = res.data;
  const rows = (d.assets || []).slice(0, 10).map((a, i) => {
    const chg = a.change24hPercent !== null ? `${a.change24hPercent >= 0 ? "🟢 +" : "🔴 "}${a.change24hPercent}%` : "—";
    const inr = a.priceInr ? ` (₹${formatNum(a.priceInr)})` : "";
    return `${i + 1}. <b>${escapeHtml(a.symbol)}</b> (${escapeHtml(a.name)}): <code>$${a.priceUsd}</code>${inr} · ${chg}`;
  });
  return [`🪙 <b>LIVE MARKET QUOTES</b>`, ``, `<blockquote>${rows.join("\n")}</blockquote>`, `⚡ <i>${res.executionTimeMs}ms</i>`].join("\n");
}

export function formatTranslateHtml(res) {
  const d = res.data;
  return [
    `🌍 <b>LIVE TRANSLATION</b>`,
    `<code>${escapeHtml(d.fromLang)}</code> → <code>${escapeHtml(d.toLang)}</code>`,
    ``,
    `<blockquote>📝 <b>Source:</b> ${escapeHtml(d.sourceText)}`,
    `✨ <b>Result:</b> <b>${escapeHtml(d.translatedText)}</b></blockquote>`,
    `⚡ <i>${res.executionTimeMs}ms</i>`,
  ].join("\n");
}

export function formatDictHtml(res) {
  const d = res.data;
  const defs = (d.meanings || []).slice(0, 3).map((m) => {
    const first = m.definitions?.[0];
    return `• <i>(${escapeHtml(m.partOfSpeech)})</i> ${escapeHtml(first?.definition || "")}${first?.example ? `\n  💬 "${escapeHtml(first.example)}"` : ""}`;
  });
  return [`📖 <b>DICTIONARY</b>  ·  <b>${escapeHtml(d.word)}</b> ${d.phonetic ? `<code>${escapeHtml(d.phonetic)}</code>` : ""}`, ``, `<blockquote>${defs.join("\n\n")}</blockquote>`, `⚡ <i>${res.executionTimeMs}ms</i>`].join("\n");
}

export function formatReconHtml(res) {
  const d = res.data;
  if (d.targetType === "mac" && d.macVendor) {
    const m = d.macVendor;
    return [
      `🖥️ <b>IEEE MAC / OUI VENDOR LOOKUP</b>`,
      `<code>${escapeHtml(m.mac)}</code>  ·  Prefix <code>${escapeHtml(m.macPrefix)}</code>`,
      ``,
      `<blockquote>🏭 <b>Manufacturer:</b> <b>${escapeHtml(m.company || "Unknown")}</b>`,
      `🌍 <b>Country:</b> ${escapeHtml(m.country || "N/A")} · <b>Block:</b> <code>${escapeHtml(m.blockType || "MA-L")}</code>`,
      ...(m.address ? [`📍 <b>Address:</b> ${escapeHtml(m.address)}`] : []),
      `🔒 <b>Randomized / Private:</b> ${m.isRand ? "Yes" : "No"} / ${m.isPrivate ? "Yes" : "No"}</blockquote>`,
      `⚡ <i>${res.executionTimeMs}ms</i>`,
    ].join("\n");
  }
  const lines = [`🛡️ <b>UNIFIED NETWORK RECON (${escapeHtml(String(d.targetType || "").toUpperCase())})</b>`, `<code>${escapeHtml(d.normalizedTarget)}</code>`, ``];
  if (d.whois) lines.push(`<blockquote>🌍 <b>Registrar / Org:</b> ${escapeHtml([d.whois.registrar, d.whois.organization, d.whois.country].filter(Boolean).join(" · ") || "N/A")}\n📅 <b>Created / Expires:</b> <code>${escapeHtml(d.whois.createdAt || "N/A")}</code> → <code>${escapeHtml(d.whois.expiresAt || "N/A")}</code></blockquote>`);
  if (d.ipinfo) lines.push(`<blockquote>🧭 <b>IP / Geo:</b> <code>${escapeHtml(d.ipinfo.resolvedIp)}</code> · ${escapeHtml([d.ipinfo.city, d.ipinfo.country].filter(Boolean).join(", "))}\n🏢 <b>ASN / ISP:</b> <code>${escapeHtml(d.ipinfo.asn || "N/A")}</code> · ${escapeHtml(d.ipinfo.isp || "N/A")}</blockquote>`);
  if (d.dns) lines.push(`<blockquote>📡 <b>DNS:</b> A: ${d.dns.a?.slice(0, 3).map((x) => `<code>${escapeHtml(x)}</code>`).join(", ") || "None"}\n🛡️ <b>Mail Security:</b> SPF ${d.dns.emailSecurity?.hasSpf ? "✅" : "❌"} · DMARC ${d.dns.emailSecurity?.hasDmarc ? "✅" : "❌"} (${escapeHtml(d.dns.emailSecurity?.mailProvider || "—")})</blockquote>`);
  if (d.ssl) lines.push(`<blockquote>🔐 <b>TLS / SSL:</b> ${d.ssl.authorized && !d.ssl.isExpired ? "🟢 Trusted" : "🔴 Untrusted"} · ${escapeHtml(d.ssl.issuer?.O || d.ssl.issuer?.CN || "Issuer")} · <b>${d.ssl.daysRemaining ?? "?"}d</b> left</blockquote>`);
  if (d.shodan) lines.push(`<blockquote>🛰️ <b>Shodan InternetDB (<code>${escapeHtml(d.shodan.ip)}</code>):</b>\n🔌 <b>Ports:</b> ${d.shodan.ports?.length ? d.shodan.ports.map((p) => `<code>${p}</code>`).join(", ") : "None"}\n⚠️ <b>CVEs:</b> ${d.shodan.vulns?.length ? d.shodan.vulns.slice(0, 6).map(escapeHtml).join(", ") : "None detected"}</blockquote>`);
  if (d.subdomains?.totalSubdomains) lines.push(`<blockquote expandable>🔎 <b>Subdomains (${d.subdomains.totalSubdomains}):</b>\n${d.subdomains.subdomains.slice(0, 15).map((s) => `• <code>${escapeHtml(s)}</code>`).join("\n")}</blockquote>`);
  lines.push(`⚡ <i>${res.executionTimeMs}ms</i>`);
  return lines.join("\n");
}

export function formatOsintHtml(res) {
  const d = res.data;
  if (d.mode === "password" && d.passwordLeak) {
    const p = d.passwordLeak;
    return [
      `🔑 <b>PASSWORD BREACH CHECK (k-Anonymity)</b>`,
      `SHA-1 Prefix: <code>${escapeHtml(p.sha1Prefix)}*****</code>`,
      ``,
      `<blockquote>${p.leaked ? `🚨 <b>EXPOSED!</b> Found <b>${formatNum(p.breachOccurrences)}</b> times in known credential leaks.` : "✅ <b>CLEAN:</b> 0 matches in HIBP PwnedPasswords."}`,
      `🔒 <i>${escapeHtml(p.privacyNotice)}</i></blockquote>`,
      `⚡ <i>${res.executionTimeMs}ms</i>`,
    ].join("\n");
  }
  if (d.mode === "discord" && d.discordInfo) {
    const g = d.discordInfo;
    return [
      `🎮 <b>DISCORD SERVER INVITE OSINT</b>`,
      `<a href="${escapeAttr(g.url)}"><b>${escapeHtml(g.serverName)}</b></a>  ·  <code>${escapeHtml(g.inviteCode)}</code>`,
      ``,
      ...(g.description ? [`<blockquote>📝 <i>${escapeHtml(truncateSafe(g.description, 300))}</i></blockquote>`] : []),
      `<blockquote>👥 <b>Members:</b> <code>${formatNum(g.memberCount)}</code> · 🟢 <b>Online:</b> <code>${formatNum(g.onlineCount)}</code>`,
      `💎 <b>Boosts:</b> <code>${formatNum(g.boostCount)}</code> · 🛡️ <b>Verification:</b> Lvl ${g.verificationLevel ?? 0}</blockquote>`,
      `⚡ <i>${res.executionTimeMs}ms</i>`,
    ].join("\n");
  }
  if (d.mode === "telegram" && d.telegramInfo) {
    const t = d.telegramInfo;
    const posts = (t.recentPosts || []).slice(0, 4).map((p, i) => `${i + 1}. ${escapeHtml(truncateSafe(p.text, 220))}${p.views ? ` <i>(${escapeHtml(p.views)} views)</i>` : ""}`);
    return [
      `✈️ <b>TELEGRAM PUBLIC CHANNEL OSINT</b>`,
      `<a href="${escapeAttr(t.url)}"><b>${escapeHtml(t.title || `@${t.handle}`)}</b></a>${t.verified ? " ☑️" : ""}  ·  <code>@${escapeHtml(t.handle)}</code>`,
      ``,
      `<blockquote>👥 <b>Audience:</b> ${escapeHtml(t.subscribersText || t.counters?.join(" · ") || "Public")}${t.description ? `\n📝 ${escapeHtml(truncateSafe(t.description, 260))}` : ""}</blockquote>`,
      ...(posts.length ? [`<blockquote expandable>📰 <b>Recent Public Posts (${t.recentPosts.length}):</b>\n${posts.join("\n\n")}</blockquote>`] : []),
      `⚡ <i>${res.executionTimeMs}ms</i>`,
    ].join("\n");
  }
  if (d.mode === "email") {
    const em = d.emailInfo;
    const br = d.breachInfo;
    const lines = [`📧 <b>UNIFIED EMAIL &amp; BREACH OSINT</b>`, `<code>${escapeHtml(d.query)}</code>`, ``];
    if (em) lines.push(`<blockquote>📬 <b>Deliverable MX:</b> ${em.deliverableMx ? "✅ Yes" : "❌ No"} (${escapeHtml(em.mailProvider || "Unknown")})\n🛡️ <b>SPF / DMARC:</b> ${em.hasSpf ? "✅" : "❌"} / ${em.hasDmarc ? "✅" : "❌"} · <b>Disposable:</b> ${em.isDisposable ? "⚠️ Yes" : "✅ Clean"}</blockquote>`);
    if (br) {
      const brList = (br.breaches || []).slice(0, 6).map((b) => `• <b>${escapeHtml(b.name)}</b> (${escapeHtml(b.breachedDate || "—")})`);
      lines.push(`<blockquote expandable>🚨 <b>Breach Exposure:</b> ${br.exposed ? `<b>${br.breachCount} breaches</b>` : "✅ 0 breaches found"}${brList.length ? `\n${brList.join("\n")}` : ""}</blockquote>`);
    }
    lines.push(`⚡ <i>${res.executionTimeMs}ms</i>`);
    return lines.join("\n");
  }
  const u = d.usernameInfo;
  const rows = (u?.profiles || []).map((p) => p.found ? `✅ <a href="${escapeAttr(p.profileUrl)}"><b>${escapeHtml(p.platform)}</b></a>` : `⚪ ${escapeHtml(p.platform)} — Not found`);
  return [
    `🕵️ <b>UNIFIED USERNAME OSINT</b>`,
    `Handle: <code>@${escapeHtml(u?.username || d.query)}</code>  ·  Found on <b>${u?.foundCount || 0}/${u?.checkedCount || 0}</b> platforms`,
    ``,
    `<blockquote expandable>${rows.join("\n")}</blockquote>`,
    `⚡ <i>${res.executionTimeMs}ms</i>`,
  ].join("\n");
}

export function formatDevHtml(res) {
  const d = res.data;
  if (d.github || d.pkg) {
    const parts = [];
    if (d.github) parts.push(formatGithubHtml({ ...res, data: d.github }).html);
    if (d.pkg) parts.push(formatPkgHtml({ ...res, data: d.pkg }));
    return parts.join("\n\n");
  }
  if (d.registry) return formatPkgHtml(res);
  return formatGithubHtml(res).html;
}

export function formatMarketHtml(res) {
  const d = res.data;
  if (d.mode === "fx" && d.fx) return formatCurrencyHtml({ ...res, data: d.fx });
  if (d.convertedAmount !== undefined) return formatCurrencyHtml(res);
  if (d.market) return formatCryptoHtml({ ...res, data: d.market });
  return formatCryptoHtml(res);
}

export function formatLangHtml(res) {
  const d = res.data;
  if (d.mode === "dictionary" && d.dictionary) {
    const base = formatDictHtml({ ...res, data: d.dictionary });
    const trRows = (d.translations || []).map((t) => `• <code>${escapeHtml(t.toLang)}</code>: <b>${escapeHtml(t.translatedText)}</b>`);
    return trRows.length ? `${base}\n<blockquote>🌍 <b>Quick Translations:</b>\n${trRows.join("\n")}</blockquote>` : base;
  }
  if (d.translation) return formatTranslateHtml({ ...res, data: d.translation });
  return formatErrorMessage("Language Lookup", "/lang", "No result");
}

export function formatBankHtml(res) {
  const d = res.data;
  if (d.mode === "bin" && d.binInfo) {
    const b = d.binInfo;
    return [
      `💳 <b>CARD BIN / IIN OSINT</b>`,
      `<code>${escapeHtml(b.bin)}</code>  ·  <b>${escapeHtml(b.scheme || "CARD")}</b>`,
      ``,
      `<blockquote>🏦 <b>Issuer Bank:</b> <b>${escapeHtml(b.issuer || "Unknown")}</b>`,
      `🪪 <b>Type / Tier:</b> ${escapeHtml([b.type, b.cardTier].filter(Boolean).join(" · ") || "N/A")}`,
      `🌍 <b>Country:</b> ${escapeHtml(b.country?.name || "N/A")} (${escapeHtml(b.country?.alpha2 || "—")})</blockquote>`,
      `⚡ <i>${res.executionTimeMs}ms</i>`,
    ].join("\n");
  }
  return formatIfscHtml({ ...res, data: d.ifscInfo || d });
}

export function formatMediaDownloadHtml(res) {
  const d = res.data;
  if (!d) return "No media data found.";
  const title = d.title ? escapeHtml(d.title) : "Media Download";
  const author = d.author?.username ? ` · <b>@${escapeHtml(d.author.username)}</b>` : "";
  const fmtRows = (d.formats || []).slice(0, 6).map((f, i) => `${i + 1}. <a href="${escapeAttr(f.url)}"><b>${escapeHtml(f.quality || "Stream")} (${escapeHtml(String(f.container || "mp4").toUpperCase())})</b></a>${f.fileSizeText ? ` · ${escapeHtml(f.fileSizeText)}` : ""}`);
  const searchRows = (d.searchResults || []).slice(0, 6).map((s, i) => `${i + 1}. <a href="${escapeAttr(s.imageUrl || s.url || d.sourceUrl || "#")}"><b>${escapeHtml(truncateSafe(s.title || `Pin #${i + 1}`, 70))}</b></a>`);

  return [
    `📥 <b>${escapeHtml(String(d.platform || "MEDIA").toUpperCase())} ${d.mode === "search" ? "SEARCH RESULTS" : "MEDIA DOWNLOADER"}</b>`,
    `<a href="${escapeAttr(d.sourceUrl || d.requestedInput || "#")}"><b>${title}</b></a>${author}`,
    ``,
    ...(d.description ? [`<blockquote>📝 <i>${escapeHtml(truncateSafe(d.description, 280))}</i></blockquote>`] : []),
    ...(fmtRows.length ? [`<blockquote expandable>💾 <b>Download Streams (${d.formats.length}):</b>\n${fmtRows.join("\n")}</blockquote>`] : []),
    ...(searchRows.length ? [`<blockquote expandable>🖼️ <b>Results (${d.searchResults.length}):</b>\n${searchRows.join("\n")}</blockquote>`] : []),
    `⚡ <i>${res.executionTimeMs}ms</i>`,
  ].join("\n");
}
