import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app = new App({
  token: process.env.SLACK_BOT_TOKEN!,
  signingSecret: process.env.SLACK_SIGNING_SECRET!
});

// 1. Welcome new members
app.event('member_joined_channel', async ({ event, say }) => {
    if (event.channel === process.env.CHANNEL_ID) {
        await say(`<@${event.user}> welcome to miguel's channel!`);
    }
});

// 2. Respond to "welcomebot is the goat"
app.message('welcomebot is the goat', async ({ message, say }) => {
  if (!('subtype' in message) || message.subtype === undefined) {
    if (message.user) {
      await say(`Thanks, <@${message.user}>`);
    }
  }
});

// 3. Handle /delete-last slash command
app.command('/delete-last', async ({ command, ack, client }) => {
  await ack();

  try {
    const result = await client.conversations.history({
      channel: command.channel_id,
      limit: 10
    });

    if (!result.messages || result.messages.length === 0) {
      await client.chat.postEphemeral({
        channel: command.channel_id,
        user: command.user_id,
        text: "No messages found in this channel."
      });
      return;
    }
    
    // Find the most recent message posted by the bot
    const lastBotMessage = result.messages.find(msg => msg.bot_id || msg.subtype === 'bot_message');

    if (!lastBotMessage || !lastBotMessage.ts) {
      await client.chat.postEphemeral({
        channel: command.channel_id,
        user: command.user_id,
        text: "Could not find a recent message sent by the bot to delete."
      });
      return;
    }

    await client.chat.delete({
      channel: command.channel_id,
      ts: lastBotMessage.ts
    });

    await client.chat.postEphemeral({
      channel: command.channel_id,
      user: command.user_id,
      text: "Last bot message deleted successfully!"
    });

  } catch (error) {
    console.error('Error deleting last message:', error);
    await client.chat.postEphemeral({
      channel: command.channel_id,
      user: command.user_id,
      text: "Failed to delete the last message. Make sure I have 'chat:write' and history scopes!"
    });
  }
});

// 4. Start the app server
(async () => {
    await app.start(process.env.PORT || 3000);
    app.logger.info('Your Slack bot is running!');
})();