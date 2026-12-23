# Stage 1: build the static React files
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
# .env is copied too: Vite bakes VITE_API_URL into the JS during build
COPY . .
RUN npm run build

# Stage 2: serve the built files with nginx (no Node in the final image)
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80