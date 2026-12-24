FROM php:8.4-apache

# PHP extensions Laravel needs (SQLite, mbstring, zip, bcmath)
RUN apt-get update \
    && apt-get install -y --no-install-recommends libonig-dev libsqlite3-dev libzip-dev unzip \
    && docker-php-ext-install -j"$(nproc)" pdo_sqlite mbstring zip bcmath \
    && a2enmod rewrite \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Install PHP dependencies first so Docker can cache this layer
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --no-scripts --no-autoloader --prefer-dist

COPY . .

# Render serves the app at the domain root: remove the local /jun_portfolio sub-folder settings
RUN sed -i '/RewriteBase \/jun_portfolio\//d' public/.htaccess \
    && sed -i "s|'/jun_portfolio/api/enquiry'|'/api/enquiry'|" public/portfolio/index.html \
    && grep -q "ENQUIRY_URL='/api/enquiry'" public/portfolio/index.html \
    && composer dump-autoload --no-dev --optimize --no-interaction \
    && mkdir -p storage/logs storage/framework/cache/data storage/framework/sessions storage/framework/views bootstrap/cache \
    && touch database/database.sqlite \
    && php artisan migrate --force --no-interaction \
    && chown -R www-data:www-data storage bootstrap/cache database

# Apache listens on Render's $PORT at runtime (see entrypoint)
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
COPY docker/apache-vhost.conf /etc/apache2/sites-available/000-default.conf.template
RUN chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 8080

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
CMD ["apache2-foreground"]
