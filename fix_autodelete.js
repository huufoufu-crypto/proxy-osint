import fs from 'fs';
const path = 'lib/botCore.mjs';
let content = fs.readFileSync(path, 'utf8');

// 1. Helper function add karo
const helperCode = `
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
`;

// 2. Purane map ko naye helper se replace karo
content = content.replace('const botProfiles = new Map();', helperCode);

// 3. Saare result sends ko auto-delete wale se replace karo
content = content.replace(/await tgSendMessage\(botToken, chatId, (out\.html|out\.fullHtml|formatted\.html|htmlResult|startMsg\.html),/g, 'await sendAndAutoDelete(botToken, chatId, $1,');
content = content.replace(/await tgSendMessage\(botToken, chatId, \[/g, 'await sendAndAutoDelete(botToken, chatId, [');
content = content.replace(/await tgSendPhotoBuffer\(botToken, chatId, img\.buffer,/g, 'await sendPhotoAndAutoDelete(botToken, chatId, img.buffer,');

fs.writeFileSync(path, content);
console.log("✅ Auto-delete feature successfully added!");
