\## Cron Schedule

0 1 \* \* \*



\## Data Source

Reads from ../expense-web/expenses.json



\## Email Output

\- To: your email address

\- Subject: Daily Expense Summary - \[date]

\- Body: total spent today, breakdown by category



\## Stack

\- node-cron

\- nodemailer

\- Mailtrap SMTP for testing



\## No web interface, no Express, no REST API

