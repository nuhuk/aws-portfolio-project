
const AWS = require('aws-sdk');
const ses = new AWS.SES();

exports.handler = async (event) => {
  for (const record of event.Records) {
    const { name, email, message } = JSON.parse(record.body);

    const responseEmail = {
      Source: process.env.ADMIN_EMAIL,
      Destination: { ToAddresses: [email] },
      Message: {
        Subject: { Data: "Thanks for Contacting Me" },
        Body: {
          Text: {
            Data: `Hi ${name},\n\nThanks for reaching out! I received your message:\n\n\"${message}\"\n\nI'll be in touch soon.\n\nRegards,\nNuhu Ali`,
          },
        },
      },
    };

    await ses.sendEmail(responseEmail).promise();
  }
};
