#!/usr/bin/env bash
# Exécuté sur le VPS par GitHub Actions : bash -s -- <commit> <domaine> <propriétaire/dépôt>
set -euo pipefail

main() {
  local sha="$1" domain="$2" repo="$3" app=/opt/butcher-shop

  if ! docker compose version >/dev/null 2>&1 || ! docker buildx version >/dev/null 2>&1 || ! command -v git >/dev/null; then
    export DEBIAN_FRONTEND=noninteractive
    apt-get -o DPkg::Lock::Timeout=300 update
    apt-get -o DPkg::Lock::Timeout=300 install -y docker.io docker-compose-v2 docker-buildx git
    systemctl enable --now docker
  fi

  [ -d "$app/.git" ] || git clone "https://github.com/$repo.git" "$app"
  cd "$app"
  git fetch origin "$sha"
  git checkout -f "$sha"

  # Le mot de passe de la base est créé sur le serveur et n'en sort jamais
  if [ ! -f .env ]; then
    (umask 077; echo "POSTGRES_PASSWORD=$(openssl rand -hex 32)" > .env)
  fi
  sed -i '/^SITE_DOMAIN=/d' .env
  echo "SITE_DOMAIN=$domain" >> .env

  docker compose up -d --build --remove-orphans --wait
  # Relit le Caddyfile même si la configuration Compose n'a pas changé
  docker compose up -d --no-deps --force-recreate caddy
  docker image prune -f
  docker compose ps
}

main "$@" </dev/null
