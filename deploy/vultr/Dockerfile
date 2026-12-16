# Build from the repo root: docker build -f deploy/vultr/Dockerfile -t ducky .
FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY . .
ENV PORT=8080
EXPOSE 8080
HEALTHCHECK CMD wget -qO- http://localhost:8080/healthz || exit 1
CMD ["node", "deploy/vultr/server.js"]
