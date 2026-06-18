const mariadb = require('mariadb');

// Création d'un pool de connexions
module.exports = Object.freeze({
    pool: mariadb.createPool({
        host:  process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    })
});