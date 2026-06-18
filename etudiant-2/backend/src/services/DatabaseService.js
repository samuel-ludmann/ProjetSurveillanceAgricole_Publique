const { pool } = require('../database');

class DatabaseService {
    /**
     * Exécute une requête SELECT
     */
    async query(sql, params = []) {
        return await pool.query(sql, params);
    }

    /**
     * Exécute une requête INSERT
     */
    async insert(sql, params = []) {
        return await pool.query(sql, params);
    }

    /**
     * Exécute une requête UPDATE
     */
    async update(sql, params = []) {
        return await pool.query(sql, params);
    }

    /**
     * Exécute une requête DELETE
     */
    async delete(sql, params = []) {
        return await pool.query(sql, params);
    }

    /**
     * Récupère une seule ligne
     */
    async queryOne(sql, params = []) {
        const rows = await pool.query(sql, params);
        return rows.length > 0 ? rows[0] : null;
    }

    /**
     * Récupère plusieurs lignes
     */
    async queryMany(sql, params = []) {
        return await pool.query(sql, params);
    }

    /**
     * Vérifie si une ligne existe
     */
    async exists(sql, params = []) {
        const rows = await pool.query(sql, params);
        return rows.length > 0;
    }

    /**
     * Compte les lignes
     */
    async count(sql, params = []) {
        const rows = await pool.query(sql, params);
        return rows.length > 0 ? rows[0].count : 0;
    }

    /**
     * Obtient une connexion du pool pour les transactions
     */
    async getConnection() {
        return await pool.getConnection();
    }
}

module.exports = new DatabaseService();
