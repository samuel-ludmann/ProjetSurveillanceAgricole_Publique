# Projet Surveillance Agricole

## Description
Ce projet est une application de surveillance agricole utilisant LoRaWAN et MQTT pour la communication entre capteurs et un backend Node.js. Il inclut un frontend Vue.js pour l'interface utilisateur et une base de données pour stocker les mesures.

## Technologies utilisées
- **Backend** : Node.js avec Express
- **Base de données** : Mariadb
- **Authentification** : JWT

## Structure du projet
- `backend/` : API Node.js
- `db/` : Scripts d'initialisation de la base de données

## Installation
1. Cloner le repository.
2. Configurer l'environnement :
   - Exécuter `./create_env_backend.sh` pour créer le fichier `backend/.env` avec les variables nécessaires.
3. Lancer les services avec Docker Compose :
   ```bash
   docker-compose up -d
   ```

## Utilisation
- Accéder au frontend via `http://localhost:3000` (ou le port configuré).
- Utiliser les endpoints API pour gérer les utilisateurs, capteurs et mesures.
