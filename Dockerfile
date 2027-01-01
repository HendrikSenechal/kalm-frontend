# The webapp for hosting with containers: built once, served by nginx.
# VITE_API_URL is public and fixed in the build, so give it when building:
# docker build --build-arg VITE_API_URL=https://api.example.com/api .

FROM node:26-slim AS build
WORKDIR /app
# The version of package.json; Node no longer comes with Corepack
RUN npm install --global pnpm@10.33.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
ARG VITE_API_URL
RUN test -n "$VITE_API_URL" || { echo "VITE_API_URL is missing" >&2; exit 1; }
RUN VITE_API_URL="$VITE_API_URL" pnpm build

# Runs as a normal user, so on a port above 1024
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --start-interval=2s \
  CMD ["wget", "-q", "-O", "/dev/null", "http://127.0.0.1:8080/robots.txt"]
