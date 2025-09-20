const { App } = require('@slack/bolt');
const axios = require('axios');

require('dotenv').config();

const slackWebhookUrl = process.env.SLACK_WEBHOOK_URL;
const apiEndpoint = process.env.API_ENDPOINT;

const app = new App({
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  token: process.env.SLACK_BOT_TOKEN
});

(async () => {
  await app.start(process.env.PORT || 3000);
  console.log('⚡️ Bolt app is running!');
})();

async function callApiAndSendToSlack(literalText) {
  try {
    if (!slackWebhookUrl) {
      console.error('SLACK_WEBHOOK_URL environment variable is required');
      process.exit(1);
    } 

    const apiResponse = await axios.get(apiEndpoint);
    const message = apiResponse.data.value + ' ' + literalText;

  
    const slackPayload = {
      text: `${message}`,
      channel: '#nuevo-canal'
    };

    await axios.post(slackWebhookUrl, slackPayload);

  } catch (error) {
    console.error('Error:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
    }
  }
}

app.event('app_mention', async ({ event, say }) => {
  callApiAndSendToSlack(event.text);
});