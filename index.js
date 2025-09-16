const { App } = require('@slack/bolt');
const axios = require('axios');

require('dotenv').config();


const slackWebhookUrl = process.env.SLACK_WEBHOOK_URL;
const apiEndpoint = process.env.API_ENDPOINT;

const app = new App({
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  token: process.env.SLACK_BOT_TOKEN,
  slackWebhookUrl,
  apiEndpoint,
  // If you use Socket Mode, enable and provide SLACK_APP_TOKEN:
  // socketMode: true,
  // appToken: process.env.SLACK_APP_TOKEN,
});

(async () => {
  await app.start(process.env.PORT || 3000);
  console.log('⚡️ Bolt app is running!');
})();

async function callApiAndSendToSlack() {
  try {
    console.log('entrando en funcion principal...');
    
    if (!slackWebhookUrl) {
      console.error('SLACK_WEBHOOK_URL environment variable is required');
      process.exit(1);
    } else {
      console.log('ok');
    }

    console.log('Calling API endpoint...');
    const apiResponse = await axios.get(apiEndpoint);

    const message = apiResponse.data;
    console.log('API Response:', message);

    console.log('Sending to Slack channel');
    const slackPayload = {
      text: `API Response: ${message}`,
      channel: '#nuevo-canal'
    };

    await axios.post(slackWebhookUrl, slackPayload);
    console.log('Message sent to Slack successfully!');

  } catch (error) {
    console.error('Error:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
    }
  }
}

app.event('app_mention', async ({ event, say }) => {
  await say(`Hello, <@${event.user}>!`);
  console.log('great! it worked!');
  callApiAndSendToSlack();
});