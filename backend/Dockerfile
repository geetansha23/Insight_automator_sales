FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:20-alpine
WORKDIR /app
RUN adduser --disabled-password --gecos "" appuser
COPY --from=builder /app/node_modules ./node_modules
COPY --chown=appuser:appuser . .
USER appuser
EXPOSE 8000
CMD ["node", "src/index.js"]
```

---

### `backend/.dockerignore`
```
node_modules/
.env
.env.local
npm-debug.log