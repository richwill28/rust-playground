# Deployment Dockerfile
FROM ubuntu:24.04

ENV DEBIAN_FRONTEND="noninteractive"

# APT downloads as _apt, so this public CA bundle must be readable by that user.
RUN --mount=type=secret,id=hetzner_apt_ca,mode=0444 \
    set -eu; \
    set --; \
    if [ -f /run/secrets/hetzner_apt_ca ]; then \
        sed -i \
          -e 's|http://archive.ubuntu.com/ubuntu|https://mirror.hetzner.com/ubuntu/packages|g' \
          -e 's|http://security.ubuntu.com/ubuntu|https://mirror.hetzner.com/ubuntu/security|g' \
          /etc/apt/sources.list.d/ubuntu.sources; \
        echo 'Acquire::ForceIPv4 "true";' > /etc/apt/apt.conf.d/99hetzner-ipv4; \
        set -- -o Acquire::https::CaInfo=/run/secrets/hetzner_apt_ca; \
    fi; \
    apt-get "$@" -o APT::Update::Error-Mode=any update && apt-get "$@" install -y \
    build-essential \
    cmake \
    curl \
    file \
    gcc \
    git \
    libssl-dev \
    pkg-config \
    docker.io \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Install Rust
RUN curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
ENV PATH="/root/.cargo/bin:${PATH}"

# Install Node.js and pnpm for frontend
RUN curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
RUN apt-get install -y nodejs
RUN npm install -g pnpm

# Copy all source code
WORKDIR /app
COPY . .

# Build frontend
WORKDIR /app/ui/frontend
RUN pnpm install && pnpm build

# Build orchestrator components
WORKDIR /app/compiler/base/orchestrator
RUN cargo build --release

# Build the main UI server
WORKDIR /app/ui
RUN cargo build --release

# Set up the runtime environment
ENV PLAYGROUND_UI_ROOT="/app/ui/frontend/build"
ENV PLAYGROUND_UI_ADDRESS="0.0.0.0"
ENV PLAYGROUND_UI_PORT="3000"
ENV PLAYGROUND_CORS_ENABLED="1"
ENV PLAYGROUND_SKIP_COMPILER_FETCH="0"

# Copy the worker binary to expected location
RUN mkdir -p /root/.cargo/bin
RUN cp /app/compiler/base/orchestrator/target/release/worker /root/.cargo/bin/

# Make scripts executable
RUN chmod +x /app/compiler/fetch.sh /app/start.sh

EXPOSE 3000

# Use minimal startup script that runs fetch.sh then starts server
CMD ["/app/start.sh"]