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

(async () => {
    await app.start(process.env.PORT || 3000);
    app.logger.info('Your Slack bot is running!');
})();