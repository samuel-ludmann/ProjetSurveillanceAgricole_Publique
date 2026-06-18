const { pool } = require('../database');

class SensorsService {
    /**
     * Crée un nouveau capteur
     */
    async createSensor(ttn_dev_eui, user_id, description = "", temperature_threshold = 0, humidity_threshold = 0) {
        // Vérifier si le capteur existe déjà
        const existingSensor = await pool.query(
            "SELECT id FROM sensors WHERE ttn_dev_eui = ?",
            [ttn_dev_eui]
        );

        if (existingSensor.length > 0) {
            throw new Error('Ce capteur est déjà enregistré.');
        }

        // Créer le capteur
        await pool.query(
            "INSERT INTO sensors(ttn_dev_eui, description, temperature_threshold, humidity_threshold, user_id) VALUES (?, ?, ?, ?, ?)",
            [ttn_dev_eui, description, temperature_threshold, humidity_threshold, user_id]
        );

        return { message: "Capteur enregistré avec succès." };
    }

    /**
     * Met à jour un capteur
     */
    async updateSensor(sensor_id, user_id, updates) {
        // Vérifier que le capteur appartient à l'utilisateur
        const sensor = await pool.query(
            "SELECT * FROM sensors WHERE id = ? AND user_id = ?",
            [sensor_id, user_id]
        );

        if (sensor.length === 0) {
            throw new Error('Aucun capteur trouvé');
        }

        let updateFields = [];
        let updateValues = [];

        if (updates.description !== undefined) {
            updateFields.push("description = ?");
            updateValues.push(updates.description);
        }
        if (updates.temperature_threshold !== undefined) {
            updateFields.push("temperature_threshold = ?");
            updateValues.push(updates.temperature_threshold);
        }
        if (updates.humidity_threshold !== undefined) {
            updateFields.push("humidity_threshold = ?");
            updateValues.push(updates.humidity_threshold);
        }

        if (updateFields.length === 0) {
            throw new Error('Au moins un des champs (description, temperature_threshold, humidity_threshold) est obligatoire.');
        }

        updateValues.push(sensor_id);
        updateValues.push(user_id);

        const updateQuery = `UPDATE sensors SET ${updateFields.join(', ')} WHERE id = ? AND user_id = ?`;
        await pool.query(updateQuery, updateValues);

        return { message: "Capteur mis à jour avec succès." };
    }

    /**
     * Récupère tous les capteurs d'un utilisateur
     */
    async getUserSensors(user_id) {
        const sensors = await pool.query(
            "SELECT * FROM sensors WHERE user_id = ?",
            [user_id]
        );

        if (sensors.length === 0) {
            throw new Error('Aucun capteur enregistré.');
        }

        // Ajouter la dernière mesure de chaque capteur
        for (let i = 0; i < sensors.length; i++) {
            const lastMeasure = await pool.query(
                "SELECT * FROM measures WHERE sensor_id = ? ORDER BY date DESC LIMIT 1",
                [sensors[i].id]
            );
            if (lastMeasure.length > 0) {
                sensors[i].last_measure = lastMeasure[0];
            }
        }

        return sensors;
    }

    /**
     * Récupère un capteur spécifique
     */
    async getSensor(sensor_id, user_id) {
        const sensor = await pool.query(
            "SELECT * FROM sensors WHERE user_id = ? AND id = ?",
            [user_id, sensor_id]
        );

        if (sensor.length === 0) {
            throw new Error('Aucun capteur enregistré.');
        }

        return sensor[0];
    }

    /**
     * Supprime un capteur
     */
    async deleteSensor(sensor_id, user_id) {
        const sensor = await pool.query(
            "SELECT * FROM sensors WHERE user_id = ? AND id = ?",
            [user_id, sensor_id]
        );

        if (sensor.length === 0) {
            throw new Error('Aucun capteur enregistré.');
        }

        // Supprimer les mesures associées
        await pool.query(
            "DELETE FROM measures WHERE sensor_id = ?",
            [sensor_id]
        );

        // Supprimer le capteur
        await pool.query(
            "DELETE FROM sensors WHERE user_id = ? AND id = ?",
            [user_id, sensor_id]
        );

        return { message: "Capteur supprimé." };
    }

    /**
     * Récupère un capteur par son dev_eui (utilisé par MQTT)
     */
    async getSensorByDevEui(dev_eui) {
        const result = await pool.query(
            "SELECT * FROM sensors WHERE ttn_dev_eui = ? LIMIT 1",
            [dev_eui]
        );
        return result.length > 0 ? result[0] : null;
    }
}

module.exports = new SensorsService();
