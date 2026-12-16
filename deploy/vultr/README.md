# Run Ducky on Vultr

1. Create a Vultr instance (Docker marketplace image) in the region closest to the event.
2. On the instance: clone the repo, then `docker build -f deploy/vultr/Dockerfile -t ducky .`
3. Run it with the partner settings you have, for example:
   `docker run -d -p 80:8080 --env-file .env --restart unless-stopped ducky`
4. Put Caddy in front for https, then point the event's API and webhook links at it.

Settings are the same as on Vercel; see `connectors/README.md`. Leave out any partner you don't have; the app falls back for it.
