FROM node:22-alpine
WORKDIR /app

# Install deps first so Docker caches this layer when only code changes
COPY package*.json ./
RUN npm install --omit=dev

COPY . .

EXPOSE 3000
# Env vars (DATABASE_URL etc.) are passed in at runtime, never baked into the image
CMD ["node", "index.js"]
