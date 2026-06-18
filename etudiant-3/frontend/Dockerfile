# Utiliser une image Node pour construire le front
FROM node:20

# Dossier de travail
WORKDIR /app

# Installation des dépendances
COPY package*.json ./
RUN npm install

# Copie du code source
COPY . .

# Lancement du serveur de développement Vue.js
CMD ["npm", "run", "dev"]