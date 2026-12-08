import fs from 'fs';
const path = 'lib/botCore.mjs';
let content = fs.readFileSync(path, 'utf8');

// Naya send function jo 13 sec baad delete karega
const autoDeleteHelper = `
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
`;

// Helper ko imports ke baad add karo
content = content.replace('const botProfiles = new Map();', autoDeleteHelper + '\nconst botProfiles = new Map();');

// Ab saare tgSendMessage aur tgSendPhotoBuffer ko auto-delete wale se replace karo
// Sirf jab wo result bhej rahe ho (not usage or errors)
content = content.replace(/await tgSendMessage\(botToken, chatId, (out\.html|out\.fullHtml|formatted\.html|htmlResult|startMsg\.html),/g, 'await sendAndAutoDelete(botToken, chatId, $1,');
content = content.replace(/await tgSendMessage\(botToken, chatId, \[/g, 'await sendAndAutoDelete(botToken, chatId, [');
content = content.replace(/await tgSendPhotoBuffer\(botToken, chatId, img\.buffer,/g, 'await sendPhotoAndAutoDelete(botToken, chatId, img.buffer,');

fs.writeFileSync(path, content);
console.log("✅ Auto-delete feature added successfully!");
