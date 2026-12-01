# syntax=docker/dockerfile:1
# Production Cloud Run defaults (same hosts as ecart/.env.production).
# Override with --build-arg for VPC/private IPs (e.g. http://10.160.0.2:8082).
# CI also builds via .github/Dockerfile (same URL defaults).

FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG NEXT_PUBLIC_APP_URL=https://pos-ui-1089274910156.asia-southeast1.run.app
ARG NEXT_PUBLIC_PRODUCT_STORE_ID=OFBIZ_STORE
ARG NEXT_PUBLIC_STORE_NAME=PlayPro POS
ARG NEXT_PUBLIC_DEFAULT_CURRENCY=INR
ARG NEXT_PUBLIC_POS_TERMINAL_ID=REG-1
ARG CATALOG_PROXY_TARGET=https://catalog-service-1089274910156.asia-southeast1.run.app
ARG PRICING_PROXY_TARGET=https://pricing-1089274910156.asia-southeast1.run.app
ARG PARTY_PROXY_TARGET=https://party-service-1089274910156.asia-southeast1.run.app
ARG ORDERS_PROXY_TARGET=https://orders-service-1089274910156.asia-southeast1.run.app
ARG FACILITY_PROXY_TARGET=https://facility-service-1089274910156.asia-southeast1.run.app
ARG CATALOG_API_BASE=https://catalog-service-1089274910156.asia-southeast1.run.app
ARG PRICING_API_BASE=https://pricing-1089274910156.asia-southeast1.run.app
ARG PARTY_API_BASE=https://party-service-1089274910156.asia-southeast1.run.app
ARG ORDERS_API_BASE=https://orders-service-1089274910156.asia-southeast1.run.app
ARG FACILITY_API_BASE=https://facility-service-1089274910156.asia-southeast1.run.app

ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL \
    NEXT_PUBLIC_PRODUCT_STORE_ID=$NEXT_PUBLIC_PRODUCT_STORE_ID \
    NEXT_PUBLIC_STORE_NAME=$NEXT_PUBLIC_STORE_NAME \
    NEXT_PUBLIC_DEFAULT_CURRENCY=$NEXT_PUBLIC_DEFAULT_CURRENCY \
    NEXT_PUBLIC_POS_TERMINAL_ID=$NEXT_PUBLIC_POS_TERMINAL_ID \
    CATALOG_PROXY_TARGET=$CATALOG_PROXY_TARGET \
    PRICING_PROXY_TARGET=$PRICING_PROXY_TARGET \
    PARTY_PROXY_TARGET=$PARTY_PROXY_TARGET \
    ORDERS_PROXY_TARGET=$ORDERS_PROXY_TARGET \
    FACILITY_PROXY_TARGET=$FACILITY_PROXY_TARGET \
    CATALOG_API_BASE=$CATALOG_API_BASE \
    PRICING_API_BASE=$PRICING_API_BASE \
    PARTY_API_BASE=$PARTY_API_BASE \
    ORDERS_API_BASE=$ORDERS_API_BASE \
    FACILITY_API_BASE=$FACILITY_API_BASE \
    NEXT_TELEMETRY_DISABLED=1

RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=8080 \
    HOSTNAME=0.0.0.0 \
    CATALOG_API_BASE=https://catalog-service-1089274910156.asia-southeast1.run.app \
    PRICING_API_BASE=https://pricing-1089274910156.asia-southeast1.run.app \
    PARTY_API_BASE=https://party-service-1089274910156.asia-southeast1.run.app \
    ORDERS_API_BASE=https://orders-service-1089274910156.asia-southeast1.run.app \
    FACILITY_API_BASE=https://facility-service-1089274910156.asia-southeast1.run.app \
    CATALOG_PROXY_TARGET=https://catalog-service-1089274910156.asia-southeast1.run.app \
    PRICING_PROXY_TARGET=https://pricing-1089274910156.asia-southeast1.run.app \
    PARTY_PROXY_TARGET=https://party-service-1089274910156.asia-southeast1.run.app \
    ORDERS_PROXY_TARGET=https://orders-service-1089274910156.asia-southeast1.run.app \
    FACILITY_PROXY_TARGET=https://facility-service-1089274910156.asia-southeast1.run.app

RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 8080
CMD ["node", "server.js"]
