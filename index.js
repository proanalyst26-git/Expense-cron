require('dotenv').config();
const fs = require('fs');
const path = require('path');
const cron = require('node-cron');
const nodemailer = require('nodemailer');

const EXPENSES_FILE = path.join(__dirname, '..', 'expense-web', 'expenses.json');

function getDailyExpenses(date) {
  if (!fs.existsSync(EXPENSES_FILE)) return [];
  try {
    const all = JSON.parse(fs.readFileSync(EXPENSES_FILE, 'utf8'));
    return all.filter(e => e.date === date);
  } catch {
    return [];
  }
}

function buildEmail(expenses, date) {
  const subject = `Daily Expense Summary - ${date}`;

  if (expenses.length === 0) {
    return { subject, text: `No expenses recorded for ${date}.` };
  }

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const lines = expenses.map(e => `  - ${e.description}: $${e.amount.toFixed(2)}`).join('\n');

  const text = [
    `Total spent today: $${total.toFixed(2)}`,
    '',
    'Breakdown:',
    lines,
  ].join('\n');

  return { subject, text };
}

async function sendEmail(subject, text) {
  const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_HOST,
    port: Number(process.env.MAILTRAP_PORT),
    auth: {
      user: process.env.MAILTRAP_USER,
      pass: process.env.MAILTRAP_PASS,
    },
  });

  await transporter.sendMail({
    from: '"Expense Cron" <noreply@expense-cron.local>',
    to: process.env.EMAIL_TO,
    subject,
    text,
  });
}

async function runDailySummary() {
  const date = new Date().toISOString().slice(0, 10);
  console.log(`[${new Date().toISOString()}] Running daily summary for ${date}`);

  const expenses = getDailyExpenses(date);
  const { subject, text } = buildEmail(expenses, date);

  await sendEmail(subject, text);
  console.log(`[${new Date().toISOString()}] Email sent to ${process.env.EMAIL_TO}`);
}

cron.schedule('0 1 * * *', () => {
  runDailySummary().catch(err => {
    console.error(`[${new Date().toISOString()}] Failed to send summary:`, err.message);
  });
});

console.log('Expense cron job started. Runs daily at 1:00 AM.');
