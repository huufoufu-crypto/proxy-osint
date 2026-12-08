import fs from 'fs';
const path = 'lib/botCore.mjs';
let content = fs.readFileSync(path, 'utf8');

// 1. Naya auto-delete function add karo
const helper = `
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
`;

// 2. Helper ko imports ke baad daalo
content = content.replace('const botProfiles = new Map();', helper + '\nconst botProfiles = new Map();');

// 3. Sirf result bhejne wali lines ko badlo (safe replace)
content = content.replace('await tgSendMessage(botToken, chatId, out.html,', 'await sendAndAutoDelete(botToken, chatId, out.html,');
content = content.replace('await tgSendMessage(botToken, chatId, out.fullHtml,', 'await sendAndAutoDelete(botToken, chatId, out.fullHtml,');
content = content.replace('await tgSendMessage(botToken, chatId, formatted.html,', 'await sendAndAutoDelete(botToken, chatId, formatted.html,');
content = content.replace('await tgSendMessage(botToken, chatId, htmlResult,', 'await sendAndAutoDelete(botToken, chatId, htmlResult,');
content = content.replace('await tgSendMessage(botToken, chatId, formatGstHtml(res).html,', 'await sendAndAutoDelete(botToken, chatId, formatGstHtml(res).html,');
content = content.replace('await tgSendMessage(botToken, chatId, out.html,', 'await sendAndAutoDelete(botToken, chatId, out.html,');
content = content.replace('await tgSendMessage(botToken, chatId, formatVoterRecordHtml(vRes),', 'await sendAndAutoDelete(botToken, chatId, formatVoterRecordHtml(vRes),');
content = content.replace('await tgSendMessage(botToken, chatId, out.html,', 'await sendAndAutoDelete(botToken, chatId, out.html,');
content = content.replace('await tgSendMessage(botToken, chatId, out.fullHtml,', 'await sendAndAutoDelete(botToken, chatId, out.fullHtml,');
content = content.replace('await tgSendMessage(botToken, chatId, [`🔀 <b>UNIFIED MULTI-SOURCE MERGE</b>', 'await sendAndAutoDelete(botToken, chatId, [`🔀 <b>UNIFIED MULTI-SOURCE MERGE</b>');
content = content.replace('await tgSendMessage(botToken, chatId, handler.fmt(res),', 'await sendAndAutoDelete(botToken, chatId, handler.fmt(res),');

content = content.replace('await tgSendPhotoBuffer(botToken, chatId, img.buffer,', 'await sendPhotoAndAutoDelete(botToken, chatId, img.buffer,');

fs.writeFileSync(path, content);
console.log("✅ Auto-delete safely added!");
