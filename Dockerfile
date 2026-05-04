# Build Stage
FROM node:20-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Production Stage
FROM node:20-slim
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY package*.json ./
RUN npm install --omit=dev

# We use a simple static server for the production build
RUN npm install -g serve

EXPOSE 3000

# Start serve on port 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
