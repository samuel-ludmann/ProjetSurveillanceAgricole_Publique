#!/bin/bash

echo "Création du fichier .env pour backend"

if [ -f backend/.env ]; then
    echo "Avertissement: Le fichier .env existe déjà. Il sera écrasé."
    read -p "Voulez-vous continuer ? (o/n): " res
    if [[ ! $res =~ ^[oO]$ ]]; then
        echo "Opération annulée."
        exit 0
    fi
fi

read -p "DEFAULT_ADMIN_EMAIL: " DEFAULT_ADMIN_EMAIL
read -p "DEFAULT_ADMIN_PASSWORD: " DEFAULT_ADMIN_PASSWORD
read -p "MQTT_PASSWORD: " MQTT_PASSWORD
read -p "MQTT_USERNAME: " MQTT_USERNAME
read -p "SMTP_USERNAME: " SMTP_USERNAME
read -p "SMTP_PASSWORD: " SMTP_PASSWORD
read -p "SMTP_HOST: " SMTP_HOST
read -p "SMTP_PORT: " SMTP_PORT
read -p "TELEGRAM_TOKEN: " TELEGRAM_TOKEN

JWT_SECRET=$(openssl rand -hex 32)

cat > backend/.env << EOF
DEFAULT_ADMIN_EMAIL=$DEFAULT_ADMIN_EMAIL
DEFAULT_ADMIN_PASSWORD=$DEFAULT_ADMIN_PASSWORD
MQTT_PASSWORD="$MQTT_PASSWORD"
MQTT_USERNAME=$MQTT_USERNAME
SMTP_USERNAME=$SMTP_USERNAME
SMTP_PASSWORD="$SMTP_PASSWORD"
SMTP_HOST=$SMTP_HOST
SMTP_PORT=$SMTP_PORT
JWT_SECRET=$JWT_SECRET
TELEGRAM_TOKEN=$TELEGRAM_TOKEN
EOF

echo "Fichier .env créé dans backend/."