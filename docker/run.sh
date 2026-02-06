#!/bin/sh
set -e

timestamp() { date +"%Y-%m-%d %T"; }

runConsoleSymfonyCommand() {
  echo "$(timestamp):[run] php bin/console $1"
  php bin/console "$1"
}

# php:8.4-fpm-alpine conf dir
XDEBUG_INI="/usr/local/etc/php/conf.d/xdebug.ini"
XDEBUG_OFF="/usr/local/etc/php/conf.d/xdebug.off"

if [ -z "${DEBUG:-}" ]; then
  echo "$(timestamp):[run] Debug disabled"
  [ -f "$XDEBUG_INI" ] && mv "$XDEBUG_INI" "$XDEBUG_OFF"
else
  echo "$(timestamp):[run] Debug enabled"
  [ -f "$XDEBUG_OFF" ] && mv "$XDEBUG_OFF" "$XDEBUG_INI"
fi

runConsoleSymfonyCommand "cache:clear"

echo "$(timestamp):[run] Running supervisord"
exec /usr/bin/supervisord -c ./docker/config/supervisord.conf