const { pool } = require('../database');
const UsersService = require('./UsersService');
const { sendDiscord, sendTelegram } = require('../integrations');

class MeasuresService {
    /**
     * Récupère toutes les mesures d'un capteur
     */
    async getMeasuresBySensor(sensor_id, user_id) {
        // Vérifier que le capteur appartient à l'utilisateur
        const sensor = await pool.query(
            "SELECT id FROM sensors WHERE id = ? AND user_id = ?",
            [sensor_id, user_id]
        );

        if (sensor.length === 0) {
            throw new Error("Aucun capteur");
        }

        const measures = await pool.query(
            "SELECT * FROM measures WHERE sensor_id = ? ORDER BY date DESC",
            [sensor_id]
        );

        if (measures.length === 0) {
            throw new Error("Aucune mesures");
        }

        return measures;
    }

    /**
     * Enregistre une nouvelle mesure
     */
    async recordMeasurement(sensor_id, temperature, humidity, date, snr, rssi) {
        await pool.query(
            "INSERT INTO measures(temperature, humidity, date, sensor_id, snr, rssi) VALUES (?, ?, ?, ?, ?, ?)",
            [temperature, humidity, date, sensor_id, snr, rssi]
        );

        console.log(`Mesure enregistrée pour le capteur ${sensor_id}`);
    }

    /**
     * Vérifier et envoyer les alertes
     */
    async checkAndSendAlerts(sensor, sensorData) {
        const userNotifications = await UsersService.getUserNotifications(sensor.user_id);

        const alerts = this.buildAlerts(sensor, sensorData);
        
        if (alerts.hasAlert && userNotifications) {
            if (userNotifications.discord_webhook) {
                sendDiscord(userNotifications.discord_webhook, alerts.message);
            }
            if (userNotifications.telegram_chatid) {
                sendTelegram(userNotifications.telegram_chatid, alerts.message);
            }
        }
    }

    /**
     * Construire les alertes
     */
    buildAlerts(sensor, sensorData) {
        const alerts = {
            hasAlert: false,
            message: `**__⚠️ ALERTE__** (Capteur *${sensor.description}*)\n`
        };

        if (sensorData.temperature > sensor.temperature_threshold) {
            alerts.hasAlert = true;
            alerts.message += `Température: ${sensorData.temperature}°C (Seuil: ${sensor.temperature_threshold}°C)\n`;
        }

        if (sensorData.humidity > sensor.humidity_threshold) {
            alerts.hasAlert = true;
            alerts.message += `Humidité: ${sensorData.humidity}% (Seuil: ${sensor.humidity_threshold}%)`;
        }

        return alerts;
    }
}

module.exports = new MeasuresService();
