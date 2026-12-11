# ============================================================
# RAMAN INSTITUTE — Dockerfile
# ------------------------------------------------------------
# Runs the full site (static pages + chat-proxy.php + api/data.php)
# behind Apache with PHP. Needs the pdo_mysql extension for
# api/data.php to talk to a MySQL database (see docker-compose.yml
# for local practice, or k8s/ for the Kubernetes version).
#
# Build:  docker build -t raman-institute-site .
# Run:    docker run -d -p 8080:80 --name raman-site raman-institute-site
# (or just: docker compose up --build — see docker-compose.yml, which
#  also gives you a working MySQL database alongside it)
# ============================================================

FROM php:8.2-apache

RUN docker-php-ext-install pdo pdo_mysql

COPY . /var/www/html/

# Apache's default DocumentRoot is already /var/www/html, and its
# default DirectoryIndex already tries index.html, so no config
# changes are needed for that part.

EXPOSE 80
