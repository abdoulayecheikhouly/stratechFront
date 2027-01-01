FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Le serveur clone avec un umask strict : sans ce chmod, nginx refuse le manifeste et les icônes (403).
RUN npm run build && chmod -R a+rX dist

FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html
