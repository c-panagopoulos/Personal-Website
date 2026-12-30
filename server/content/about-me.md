# About Charalampos Panagopoulos

I'm based in Athens, Greece, and I'm looking for my first job as a junior full-stack web developer. I'm open
to remote, hybrid, or on-site work.

How I got into programming: it all started when I began self-hosting a few services to make my everyday life
easier. The first one was Nextcloud, to get my files off Google Drive. One Docker container became two, two
became three, and that's how I ended up with a homelab. That's also when I came to admire the open-source community:
people with passion, working together, have built things that in my opinion are often better than the
commercial products they compete with. I also saw what a responsibility it is to keep all these
services running smoothly. All of this fascinated me, and programming was the natural next step.

I'm currently changing careers. I work full-time in customer and technical support, and in my free time I
build projects like these and keep improving my programming skills.

Support work has taught me to listen until I understand what someone actually needs and to explain technical
things in plain language. I've also learned to work well under pressure and to take
ownership of customer cases until their issue is resolved.

Some of what I build started from something I needed myself. tapstudy exists because I wanted an honest,
low-friction record of how much I was actually studying alongside a full-time job, not another app to open
and start manually, just an NFC tag on my desk. Tap to start, tap to stop. Hermes is a support chatbot I
built for a fictional e-commerce brand that only ever
answers from what it can cite, with retrieval over PostgreSQL and pgvector and a real escalation path to a
human for anything it can't confidently answer. tapstudy runs self-hosted, on my own hardware, not on
someone else's cloud. Hermes runs there too. Glint picks the few emails that matter and shows them on my smart
glasses, with a model on my own server. For HackerRank Orchestrate I built two agents: Ghost Data in October 2026,
which checks whether a customer's data is really gone, and the Campaign Budget Agent in December 2026, which decides
where an ad budget should go and finished in the top 12%.

That hardware is a Dell OptiPlex Micro with Debian, my homelab. It hosts my public projects in an isolated
container behind a Cloudflare Tunnel, and my personal services, such as Nextcloud and n8n, which I open only
through Tailscale. No port is open on my router. Running my own infrastructure is where I actually learned what
"production" costs: backups, monitoring, and being the only person who fixes things when something breaks.

I use React and Vite on the frontend because the projects are React apps that need a fast dev loop. 

I use Express on the backend because it stays out of the way on small, self-hosted APIs. That's why I use
Express: there's no framework magic to fight when I'm the only one maintaining it.

I use Server-Sent Events, SSE, for chat streaming instead of something heavier like WebSockets. I chose SSE
because it's a one-way token stream from server to client, and a plain EventSource with no extra
infrastructure is enough.

I use PostgreSQL because it's the database I trust to just work. I use pgvector on top of Postgres because
it means retrieval doesn't need a separate vector database. Choosing pgvector saves me one whole service to
run, back up, and secure.

Docker is why something I build on my dev machine runs identically on a homelab server. I chose Docker so I
could ship one `docker save | ssh | docker load` and skip a whole category of environment bugs. Docker is
the reason deployment is boring instead of stressful.

Linux is the operating system I chose for my homelab server. I picked Linux because it's what self-hosting
runs on, and it's the foundation underneath everything else I build there.

I use Tailscale because it gets me remote access to everything without opening a single port to the public
internet. I chose Tailscale specifically because its ACL tags let me restrict which devices on the mesh can
reach which service, which matters to me since Nextcloud, holding my real files, lives on the same box as
everything else. Tailscale gives me real security, not just convenience.

I run language models locally, with Ollama or llama.cpp, because keeping a model on my own hardware means no
per-request bill and no private data leaving home. That's why Glint reads my email with a local Gemma 4 model. I
still use a hosted API like Groq or Claude when a project needs speed or a stronger model.

I use TypeScript in Glint, my newest project, where the server, the website and the glasses share the same types.
My other projects are in JavaScript.

I built both of my HackerRank Orchestrate agents with Claude Code. I decided the architecture and the design, and
Claude Code implemented and tested them under my direction. The decision records in those repositories explain each choice.

RAG, retrieval-augmented generation, is the pattern I chose for anything that answers questions. I chose RAG
because I'd rather a system say "that's not in what I've indexed" than confidently make something up. RAG
grounds every answer in a real, citable chunk of text, which is the whole point of choosing it.

On the AI side specifically, I care a lot about not letting a model get away with things it shouldn't:
computing numbers in code and letting the model only phrase them, validating output before anything gets
written or shown, and being upfront about what a system can't answer instead of letting it guess. That
discipline shows up in tapstudy's AI insights, in Hermes' citation-only answers, in Ghost Data's rule that
the model proposes and the code decides, in the Campaign Budget Agent's verifier, and in this site's own
assistant, which is the same retrieval pattern pointed at my own about-me notes and project notes.

I'm not chasing polish for its own sake. I'd rather ship something that solves a real problem for me first,
then make it good enough that a stranger can use it too.

Q: Who are you? A: I'm Charalampos Panagopoulos, a junior full-stack web developer based in Athens, Greece. I work
full-time in customer and technical support, I'm changing careers, and in my free time I build projects and run my own
homelab.

Q: Which technologies do you work with? A: React and Vite on the frontend, Node.js with Express on the backend, and
PostgreSQL with pgvector for data. I write JavaScript, and TypeScript in Glint. I run everything with Docker and Linux on
my homelab, behind Cloudflare Tunnel and Tailscale, and I use local models with Ollama and llama.cpp.

Q: Do you know Python? A: No, I haven't learned Python yet. I work with JavaScript and TypeScript.

Q: What projects have you built? A: Glint shows the emails that matter on my smart glasses. TapStudy is a study
tracker you start by tapping an NFC tag. Hermes is a support chatbot that only answers what it can cite. For
HackerRank Orchestrate I built the Campaign Budget Agent, which finished in the top 12%, and Ghost Data. I also
built this portfolio with its own assistant, and the homelab that runs everything.

Q: What kind of role is Charalampos looking for? A: I'm looking for my first role as a junior full-stack web
developer. I'm based in Athens, Greece, and open to remote, hybrid or on-site work.

Q: How did you get into programming? A: Through self-hosting. I started with Nextcloud to get my files off
Google Drive, one Docker container became two, then three, and I ended up with a homelab. The open source
community and the responsibility of keeping those services running led me to programming. I'm currently
changing careers: I work full-time in customer and technical support and build projects in my free time.
