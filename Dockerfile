# CMS (Vue/Vite) build thành file tĩnh, phục vụ bằng nginx.
# nginx chuyển /api/v1 sang backend trong mạng Docker, nên cookie vẫn cùng origin.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ENV VITE_API_BASE_URL=/api/v1
RUN npm run build

FROM nginx:1.29-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
