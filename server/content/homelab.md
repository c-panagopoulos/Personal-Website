# Homelab

My homelab is one small server at home that hosts my public projects, my own cloud and a local language model. It checks itself every day, tells me when something is wrong, and can fix some problems after I approve them on my phone. GitHub: https://github.com/c-panagopoulos/homelab.

## Quick answers

Q: What hardware does the homelab run on? A: The homelab runs on a Dell OptiPlex Micro with an Intel i5-10500T and 16 GB of RAM, with Debian 13, behind a UPS. It replaced my previous mini PC.

Q: What runs on the homelab? A: My homelab runs my four public projects (this portfolio, Glint, Hermes and TapStudy), a development machine, a local Gemma 4 model, n8n automations, and personal services such as Nextcloud, Jellyfin, Mealie and a password manager. Gatus, Beszel and ntfy handle monitoring and notifications.

Q: Which of my own projects are hosted on the homelab? A: Four of my projects are public on the homelab: this portfolio, Glint, Hermes and TapStudy. My private copies of Glint and TapStudy, the ones I use every day, run there too.

Q: Why did you replace the old mini PC? A: The previous mini PC of my homelab froze at random and left nothing in the logs. I tested the power adapter, the disks and the temperature one at a time and never found the cause. After the sixth freeze I moved everything to another machine, because more testing would have cost more than the replacement.

Q: Is the homelab open to the internet? A: No port is open on my router. Visitors reach my public projects through a Cloudflare Tunnel, which connects outwards, and I reach my personal services through Tailscale.

Q: What happens if a public project on the homelab is hacked? A: The attacker should reach nothing else. All the public projects share one unprivileged Incus container, separate from everything else and on its own network. Firewall rules on the server stop that container from seeing my home network, my personal services or the other containers.

Q: What is the password manager and what is Mealie on the homelab? A: I run my own password manager instead of trusting a third-party company with my passwords. Mealie is a recipe and meal-planning app, also self-hosted. Both are open-source software that I host, not something I built.

Q: What is the weakest part of the homelab? A: The homelab is one machine, so if its hardware fails, everything stops until I replace it. I accept this for a homelab. More memory would also allow a larger local model.

## How the homelab is separated

The main rule of my homelab is that if a public project is hacked, the attacker must not reach anything else. Public projects are in one Incus container. Development is in another, because a bad npm package should not reach my personal files. Personal services, monitoring, automation and the local model run in Docker. Each container has limits for memory, CPU and disk, so one project cannot take down the rest.

I chose Incus over Docker alone, because a user who controls Docker has full power over the server. A virtual machine would separate more, but it keeps more memory for itself. Cloud hosting would be easier, but I wanted to learn the operations side.

## The daily check: code decides, the model explains, I approve

Every morning a script checks the whole homelab. It looks for known vulnerabilities with Grype, OSV and the CISA list, for errors and crashes in the logs, for jobs that stopped and for old versions. Fixed rules in code decide what matters. The local Gemma model only writes a short explanation in plain words. It has no tools, and it cannot change the severity or hide a finding.

New serious problems reach my phone at once, and the rest wait for a weekly summary. For services on a short list, the notification has an approve button. After I approve, the server checks everything again, makes a backup, upgrades to the exact version I approved and waits to see that it works. If it does not, the old version and its data come back. Databases, passwords and personal files are not on that list, so I update those by hand.

The approvals are new. I tested them with throwaway containers, and they wait for their first real upgrade.

The model on the homelab reads text that strangers wrote, so there are checks against prompt injection before and after it. I tested them with five attacks and it followed none of them. A new attack could still work, but the worst result is a misleading sentence next to the correct facts.

## Deployment on the homelab

Glint publishes itself. The server asks GitHub for new commits every two minutes, builds the site, publishes it and checks that it opens. If it does not, the previous version comes back. GitHub has no key to my server, because the server pulls and GitHub does not push. My other projects are published with one command and have the same way back.

## What went wrong on the homelab

A service failed for days while its container looked healthy, so the daily check now reads the logs too. A large download filled the memory of the public container and a project was offline for about two minutes. I once installed npm packages that were only hours old, so new packages and images now wait for a week. A power cut lasted 33 minutes, and the UPS kept everything running.

## Automations

I built two n8n workflows for my homelab. One drafts my day from a sleep score and my calendar, without overlapping anything already in it. The other turns photos of handwritten notes into searchable cards. The code is at https://github.com/c-panagopoulos/n8n-automations.
