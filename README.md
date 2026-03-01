# LocalBite Food Ordering System

Welcome to LocalBite - a Smart Food Ordering Platform. This repository contains the source code and configuration for running the application using Docker. It has been upgraded with a multi-stage Docker build, explicit networking, and volume persistence tailored for robust deployment.

## Architecture

This application utilizes a single-container architecture. Both the Node.js Express server and the file-based SQLite database run collectively within an isolated environment, minimizing orchestrator overhead and ensuring straightforward deployments.

## Prerequisites

To run this application, you will need:
- [Docker Engine](https://docs.docker.com/engine/install/) (v20+ recommended)
- [Docker Compose](https://docs.docker.com/compose/install/) (v2+)
- Ensure port `3000` is unobstructed on your local network.

## Quick Start (Building and Running the Container)

To instantly provision and boot the complete LocalBite application stack, execute the following command at the root of the repository:

```bash
docker compose up --build -d
```

This will:
1. Initialize the multi-stage `Dockerfile`.
2. Build native SQLite wrappers using `node:20-bullseye` and prune compiling binaries using `node:20-bullseye-slim`.
3. Mount the persistent named volume `localbite_data_volume` to retain your orders across reboots.
4. Expose the environment live at port `3000`.

### Verifying the Setup

Open your browser and navigate to:
[http://localhost:3000](http://localhost:3000)

Use the following test credentials to access the Admin Panel:
- **Email:** `admin@localbite.com`
- **Password:** `admin123`

## Configuration Options

LocalBite exposes several configurations easily overridden via environment variables. These can be adjusted instantly directly within the `docker-compose.yml` file under the `environment` nested key, or via an overriding `.env` file mapped securely in production.

| Variable Name   | Purpose                                      | Default     |
|-----------------|----------------------------------------------|-------------|
| `NODE_ENV`      | Switches behavior between 'development' and 'production' | `production`|
| `PORT`          | Listening port for the internal Express container | `3000`      |
| `JWT_SECRET`    | Secret key for hashing Auth tokens         | `super_secure_production_secret_default_fallback` |

## Maintenance & Shut Down

To cleanly stop the application background container, run:
```bash
docker compose down
```

To entirely purge the system (including the persistent database volume to completely restage the system):
```bash
docker compose down -v
```

## Security Design

The `Dockerfile` adheres strictly to the **Principle of Least Privilege**. Following layer synthesis, the runtime process drops `root` authorization and restricts the primary command thread to the severely constrained `node` user account. Network interfaces operate over an isolated bridged network, severely limiting lateral threat escalation.