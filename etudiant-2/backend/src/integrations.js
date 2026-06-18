
const { Telegraf } = require('telegraf');
const axios = require('axios');

// Telegram
const telegramBot = new Telegraf(process.env.TELEGRAM_TOKEN);

telegramBot.start((ctx) => {
  const chatId = ctx.chat.id;
  ctx.reply(`Votre chat ID est : '${chatId}'`);
});

telegramBot.launch()
  .then(() => console.log("Bot Telegram démarré avec succès !"))
  .catch((err) => console.error("Erreur au démarrage du bot :", err));

// Fonction pour envoyer un message sur Discord
const sendDiscord = async (webhook_url, message) => {
  try {
    if (!webhook_url || !webhook_url.startsWith('https://discord.com/api/webhooks/')) {
      console.error("URL Discord webhook invalide");
      return;
    }

    await axios.post(webhook_url, { content: message }, { timeout: 10000 });
    console.log("Message envoyé sur Discord avec succès !");
  } catch (error) {
    console.error("Erreur lors de l'envoi du message Discord :", error.message);
  }
};

// Fonction pour envoyer un message sur Telegram
const sendTelegram = async (chat_id, message) => {
  try {
    if (!chat_id || !process.env.TELEGRAM_TOKEN) {
      console.error("Chat ID Telegram ou token manquant");
      return;
    }

    await axios.post(`https://api.telegram.org/bot${process.env.TELEGRAM_TOKEN}/sendMessage`, {
      "chat_id": chat_id,
      "text": message.replace(/\*/g, '').replace(/_/g, '')
    }, { timeout: 10000 });
    console.log("Message envoyé sur Telegram avec succès !");
  } catch (error) {
    console.error("Erreur lors de l'envoi du message Telegram :", error.message);
  }
};

module.exports = {
  sendDiscord,
  sendTelegram,
  bot: telegramBot
};
