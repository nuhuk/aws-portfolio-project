
const AWS = require('aws-sdk');
const mysql = require('mysql2/promise');

const ses = new AWS.SES();
const sqs = new AWS.SQS();
const sns = new AWS.SNS();

exports.handler = async (event) => {
  const { name, email, phone, message } = JSON.parse(event.body);

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
  });

  await conn.execute(
    "INSERT INTO contacts (name, email, phone, message) VALUES (?, ?, ?, ?)",
    [name, email, phone, message]
  );
  await conn.end();

  const snsMessage = `
New contact form submission:

Name: ${name}
Email: ${email}
Phone: ${phone}

Message:
${message}
`;

  await sns.publish({
    Subject: `New Contact Form Submission: ${name}`,
    Message: snsMessage,
    TopicArn: process.env.SNS_TOPIC_ARN,
  }).promise();

  await sqs.sendMessage({
    QueueUrl: process.env.SQS_URL,
    MessageBody: JSON.stringify({ name, email, message }),
  }).promise();

  return {
    statusCode: 200,
    body: JSON.stringify({ message: 'Contact submitted successfully' }),
  };
};
