FROM php:8.4-fpm-alpine

# System deps
RUN apk add --no-cache \
    nginx supervisor curl bash vim \
    imagemagick imagemagick-dev \
    icu-dev libzip-dev zlib-dev \
    libpng-dev libjpeg-turbo-dev freetype-dev \
    oniguruma-dev \
    autoconf g++ make linux-headers pkgconf

# PHP extensions (core)
RUN docker-php-ext-configure gd --with-freetype --with-jpeg \
 && docker-php-ext-install -j$(nproc) \
    pdo pdo_mysql mysqli \
    intl \
    mbstring \
    zip \
    opcache \
    gd

# PECL extensions (imagick + xdebug)
RUN pecl install imagick xdebug \
 && docker-php-ext-enable imagick xdebug

 RUN docker-php-ext-install pdo pdo_mysql mysqli

# Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Nginx config
COPY config/nginix/template/nginx.template.conf /etc/nginx/nginx.conf

# PHP config (IMPORTANT: paths change vs apk php82/php7)
COPY config/php.ini /usr/local/etc/php/conf.d/custom.ini
COPY config/xdebug.ini /usr/local/etc/php/conf.d/xdebug.ini

# PHP-FPM pool config
COPY config/fpm-pool.conf /usr/local/etc/php-fpm.d/www.conf

WORKDIR /var/www/html

# Expose nginx port (your compose maps 81 -> 8080)
EXPOSE 8080

CMD ["sh", "./docker/run.sh"]