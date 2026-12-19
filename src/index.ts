import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app = new App({
  token: process.env.SLACK_BOT_TOKEN!,
  signingSecret: process.env.SLACK_SIGNING_SECRET!
});

// Register all listeners BEFORE app.start()

app.event('member_joined_channel', async ({ event, say }) => {
    if (event.channel === process.env.CHANNEL_ID) {
        await say(`<@${event.user}> welcome to miguel's channel!`);
    }
});

// Listen for messages containing "welcomebot is the goat" (case-insensitive usually, or exact string match)
app.message('welcomebot is the goat', async ({ message, say }) => {
  // Ensure it's a standard user message (subtype is undefined) and not from a bot or other events
  if (!('subtype' in message) || message.subtype === undefined) {
    if (message.user) {
      await say(`Thanks, <@${message.user}>`);
    }
  }
});

app.command('/delete-last', async ({ command, ack, client }) => {
  // 1. Acknowledge the command request immediately
  await ack();

  try {
    // 2. Fetch the recent history of the channel where the command was invoked
    const result = await client.conversations.history({
      channel: command.channel_id,
      limit: 10 // fetch the last few messages to find the bot's latest message
    });

    if (!result.messages || result.messages.length === 0) {
      await client.chat.postEphemeral({
        channel: command.channel_id,
        user: command.user_id,
        text: "No messages found in this channel."
      });
      return;
    }

    // 3. Find the last message sent by YOUR bot in this channel
    // (Optional: if you want to delete the absolute last message regardless of sender, remove the bot_id check)
    const botId = context.botId; // Or you can filter by your bot's app user ID if known, e.g., messages with subtype 'bot_message'
    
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

    // 4. Delete that message using its timestamp (ts)
    await client.chat.delete({
      channel: command.channel_id,
      ts: lastBotMessage.ts
    });

    // Optionally send a temporary confirmation to the user who ran the command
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