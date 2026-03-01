# Stage 1: Builder
# We use the full Debian-based bullseye image for building dependencies, 
# as it includes necessary build tools for native modules like sqlite3.
FROM node:20-bullseye AS builder

WORKDIR /app

# Install build dependencies for sqlite3 native compilation
RUN apt-get update && apt-get install -y python3 make g++ ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# Copy package files first to leverage Docker layer caching
COPY localbite/package*.json ./

# Install all dependencies (including dev tools required for native builds)
RUN npm install

# Copy the rest of the application source code
COPY localbite/ ./

# Force native module rebuild for Linux environment
RUN npm rebuild sqlite3 --build-from-source

# Stage 2: Production
# We use the slim version for the final image to significantly reduce the image size,
# minimizing the security attack surface and improving deployment speed.
FROM node:20-bullseye-slim

# Set environment variable to production
ENV NODE_ENV=production
ENV PORT=3000

# Set the working directory
WORKDIR /app

# Create necessary directories and assign ownership to the non-root 'node' user.
# The 'database' directory needs to be owned by 'node' so SQLite can write to it
# when the named volume is mounted.
RUN mkdir -p /app/database && chown -R node:node /app

# Apply Principle of Least Privilege: Run the application as a non-root user
USER node

# Copy package files
COPY --chown=node:node localbite/package*.json ./

# Copy built node_modules and application code from the builder stage
# This way, we don't bring the build tools (python, g++) into the production image.
COPY --chown=node:node --from=builder /app/node_modules ./node_modules
COPY --chown=node:node --from=builder /app/config ./config
COPY --chown=node:node --from=builder /app/controllers ./controllers
COPY --chown=node:node --from=builder /app/database ./database
COPY --chown=node:node --from=builder /app/middleware ./middleware
COPY --chown=node:node --from=builder /app/public ./public
COPY --chown=node:node --from=builder /app/routes ./routes
COPY --chown=node:node --from=builder /app/views ./views
COPY --chown=node:node --from=builder /app/app.js ./app.js

# Expose the application port
EXPOSE 3000

# Implement a health check to detect container anomalies and support orchestrator auto-restarts 
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000', (res) => res.statusCode === 200 ? process.exit(0) : process.exit(1));"

# Define the default command to start the application
CMD ["npm", "start"]