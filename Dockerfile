ARG NODE_VERSION=24
ARG NGINX_VERSION=1.27.3

FROM node:${NODE_VERSION}-alpine AS front_build

WORKDIR /build

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Address of the Symfony design site, linked from the home page (required by vite.config.ts)
ARG VITE_BACKEND_URL
RUN npm run build

# ===

FROM nginx:${NGINX_VERSION}-alpine AS front_nginx

COPY docker/nginx/conf.d/default.conf /etc/nginx/conf.d/default.conf
COPY --from=front_build /build/dist /usr/share/nginx/html/app
