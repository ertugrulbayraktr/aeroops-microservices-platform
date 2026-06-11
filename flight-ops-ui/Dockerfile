# 1. asama: Vite production build
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# VITE_* degiskenleri build aninda gomulur; --build-arg ile gecirilebilir
ARG VITE_API_URL
ARG VITE_CAMEL_URL
ARG VITE_KEYCLOAK_URL
RUN npm run build

# 2. asama: statik dosyalari nginx ile sun
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
