const bcrypt = require('bcryptjs');
const { pool } = require('../database');

class UsersService {
    /**
     * Récupère tous les utilisateurs avec le nombre de capteurs
     */
    async getAllUsers() {
        const users = await pool.query(
            `SELECT u.id, u.email, u.farm_name, u.discord_webhook, u.telegram_chatid,
                    COUNT(s.id) AS sensor_count
             FROM users u
             LEFT JOIN sensors s ON s.user_id = u.id
             GROUP BY u.id`
        );

        // Convertir les BigInt en number pour la sérialisation JSON
        return users.map(user => ({
            id: Number(user.id),
            email: user.email,
            farm_name: user.farm_name,
            discord_webhook: user.discord_webhook,
            telegram_chatid: user.telegram_chatid,
            sensor_count: Number(user.sensor_count)
        }));
    }

    /**
     * Récupère les informations d'un utilisateur
     */
    async getUser(user_id) {
        const result = await pool.query(
            "SELECT * FROM users WHERE id = ?",
            [user_id]
        );
        return result.length > 0 ? result[0] : null;
    }

    /**
     * Met à jour un utilisateur
     */
    async updateUser(user_id, updates) {
        // Vérifier que l'utilisateur existe
        const user = await pool.query(
            "SELECT id FROM users WHERE id = ?",
            [user_id]
        );

        if (user.length === 0) {
            throw new Error('Aucun utilisateur trouvé');
        }

        let updateFields = [];
        let updateValues = [];

        if (updates.email !== undefined && updates.email !== null) {
            updateFields.push("email = ?");
            updateValues.push(updates.email);
        }
        if (updates.password !== undefined && updates.password !== null) {
            updateFields.push("password = ?");
            const hashedPassword = await bcrypt.hash(updates.password, 10);
            updateValues.push(hashedPassword);
        }
        if (updates.farm_name !== undefined && updates.farm_name !== null) {
            updateFields.push("farm_name = ?");
            updateValues.push(updates.farm_name);
        }
        if (updates.discord_webhook !== undefined && updates.discord_webhook !== null) {
            updateFields.push("discord_webhook = ?");
            updateValues.push(updates.discord_webhook);
        }
        if (updates.telegram_chatid !== undefined && updates.telegram_chatid !== null) {
            updateFields.push("telegram_chatid = ?");
            updateValues.push(updates.telegram_chatid);
        }

        if (updateFields.length === 0) {
            throw new Error('Au moins un des champs (email, password, farm_name, discord_webhook, telegram_chatid) est obligatoire.');
        }

        updateValues.push(user_id);

        const updateQuery = `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`;
        await pool.query(updateQuery, updateValues);

        return { message: "Utilisateur mis à jour avec succès." };
    }

    /**
     * Supprime un utilisateur et toutes ses données
     */
    async deleteUser(user_id) {
        const user = await pool.query(
            "SELECT * FROM users WHERE id = ?",
            [user_id]
        );

        if (user.length === 0) {
            throw new Error('Aucun utilisateur trouvé.');
        }

        // Supprimer les mesures associées
        await pool.query(
            "DELETE m FROM measures m INNER JOIN sensors s ON m.sensor_id = s.id WHERE s.user_id = ?",
            [user_id]
        );

        // Supprimer les capteurs
        await pool.query(
            "DELETE FROM sensors WHERE user_id = ?",
            [user_id]
        );

        // Supprimer l'utilisateur
        await pool.query(
            "DELETE FROM users WHERE id = ?",
            [user_id]
        );

        return { message: "Utilisateur supprimé." };
    }

    /**
     * Récupère les données de notification d'un utilisateur
     */
    async getUserNotifications(user_id) {
        const result = await pool.query(
            "SELECT discord_webhook, telegram_chatid FROM users WHERE id = ?",
            [user_id]
        );

        if (result.length === 0) {
            return null;
        }

        return {
            discord_webhook: result[0].discord_webhook,
            telegram_chatid: result[0].telegram_chatid
        };
    }
}

module.exports = new UsersService();