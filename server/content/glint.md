# Glint

Glint reads my Gmail, lets a language model on my own server decide which emails matter, and shows only those on my Even Realities G2 smart glasses, on my phone and on a web page. Live demo: https://glint.cpanagopoulos.dev, with invented emails. GitHub: https://github.com/c-panagopoulos/glint.

## Quick answers

Q: What is Glint? A: Glint is my project that picks the few emails that need me and shows them on my smart glasses, my phone and a web page. A model on my own server reads my Gmail and decides which emails matter.

Q: Why did you build Glint? A: I built Glint because I get many emails a day and few of them need me. An API key that is about to expire looks the same in the inbox as a shoe sale, so I built something that can tell the difference.

Q: What tech stack does Glint use? A: Glint is TypeScript end to end, in one repository with npm workspaces. The server is Node 26 and Express 5 with PostgreSQL, the website is React 19, Vite and Tailwind CSS 4, and Zod defines the data types that the server, the website and the glasses share. The model is Gemma 4 E4B on llama.cpp.

Q: Is Glint private? Does it send my emails to an AI company? A: No outside AI service reads the emails, because the model of Glint runs on my own hardware. Gmail access is read-only, so Glint cannot send, change or delete an email, and email bodies are not stored in the database.

Q: How does Glint protect itself from prompt injection? A: Glint has four layers. It cleans the text before the model, the prompt describes the email as data, the answer must match a schema and loses its links and markup, and the model has no tools. With the first version of the prompt, four of six test attacks succeeded. Now all ten are blocked, but a new attack could still work.

Q: Do I need smart glasses to try Glint? A: No. The demo of Glint runs in the browser and uses the same code as the app on the glasses, with invented emails.

Q: Why does Glint use a local model instead of a cloud API? A: Personal email is private, and with a cloud API the text would leave my home. The cost is speed: the model runs on a CPU, so each email takes several seconds.

Q: What is missing from Glint, or what comes next? A: The next steps for Glint are automated tests, a linter and checks on every push, and a clear message when the Gmail sign-in expires.

## How Glint works

Every minute the Glint server asks Gmail for the list of recent emails and downloads only the new ones. It cleans the text and sends it to the model, which must answer in a fixed JSON format. Zod checks the answer and PostgreSQL stores the result. High priority emails, deliveries, restocks and coupons send a notification through ntfy, and the rest wait quietly.

The model puts each email in one of eight categories: security, expiring, payment, action, delivery, restock, coupon or other. Code checks what it can. A coupon without a code in the email, for example, is treated as an ordinary ad.

## Glint on the glasses

On the glasses a swipe chooses an email, a tap opens it, and another tap adds the recommended task to a to-do list. No app code runs on the glasses themselves. The app is a small web page inside the phone app, which sends text to the glasses over Bluetooth. That is why the server does all the work and the glasses only show the result.

## Where Glint runs

My own Glint and the public demo are in separate Incus containers on my homelab. Only my devices can open my own Glint, through Tailscale. The public demo is only static files behind Cloudflare. Each push to main publishes the demo by itself, and the previous version comes back if the new one does not open. The reasons for each important choice are in 38 decision records in the repository.
