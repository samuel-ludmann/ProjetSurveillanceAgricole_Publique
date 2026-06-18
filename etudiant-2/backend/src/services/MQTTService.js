const mqtt = require("mqtt");
const SensorsService = require('./SensorsService');
const MeasuresService = require('./MeasuresService');
const UsersService = require('./MeasuresService')
const { sendDiscord, sendTelegram } = require('../integrations');
const { pool } = require('../database');

class MQTTService {
    constructor() {
        this.client = null;
        process.on('SIGINT', () => {
            if (this.client != null)
                this.client.end()
        });
    }

    /**
     * Connecter le client mqtt à un broker
     */
    connectClient(mqtt_url, mqtt_username, mqtt_password, topic) {
        if (this.client != null)
            this.client.end()

        this.client = mqtt.connect(mqtt_url, {
            username: mqtt_username,
            password: mqtt_password,
            clientId: `mqtt_${Math.random().toString(16).slice(3)}`,
            reconnectPeriod: 5000,
            connectTimeout: 4000
        });
        // Connecter les evenements aux fonctions de la classe
        this.client.on("connect", () => this.onConnect(topic))
        this.client.on("message", (t, msg) => this.onMessage(t, msg))
        this.client.on("close", () => this.onClose())
        this.client.on("error", (err) => this.onError(err))
    }

    /**
     * Evenement "connect" du client
     */
    onConnect(topic) {
        console.log("Connecté au broker MQTT");
        this.client.subscribe(topic, (err) => {
            if (err) {
                console.error("Erreur lors de l'abonnement MQTT :", err);
            } else {
                console.log(`Abonné à ${topic}`);
            }
        });
    }

    /**
     * Evenement "close" du client
     */
    onClose() {
        console.log("Connexion MQTT fermée");
    }

    /**
     * Evenement "error" du client
     */
    onError(err) {
        console.error("Erreur MQTT :", err);
    }

    /**
     * Evenement "message" du client
     */
    async onMessage(topic, message) {
        try {
            const parsedData = this.parseMessage(message.toString());
            if (!parsedData) return;

            const sensorData = this.extractSensorData(parsedData);
            this.logSensorData(sensorData);

            await this.processSensorData(sensorData);
        } catch (parseError) {
            console.error("Erreur lors du traitement du message MQTT :", parseError);
        }
    }

    /**
     * Parse le message en JSON et vérifié s'il contient bien un payload
     */
    parseMessage(message) {
        const data = JSON.parse(message);
        if (!data?.uplink_message?.decoded_payload) {
            return null;
        }
        return data;
    }

    /**
     * Extraction des données utiles du message
     */
    extractSensorData(data) {
        return {
            dev_eui: data.end_device_ids.dev_eui,
            temperature: data.uplink_message.decoded_payload.temperature,
            humidity: data.uplink_message.decoded_payload.humidity,
            time: new Date(data.uplink_message.rx_metadata[0].time),
            rssi: data.uplink_message.rx_metadata[0].rssi,
            snr: data.uplink_message.rx_metadata[0].snr
        };
    }

    /**
     * Afficher dans le terminal des informations sur le message
     */
    logSensorData(data) {
        console.log("==========");
        console.log(`Dev_EUI: ${data.dev_eui}`);
        console.log(`Température: ${data.temperature}°C`);
        console.log(`Humidité: ${data.humidity}%`);
        console.log(`Date: ${data.time.toISOString()}`);
        console.log(`RSSI: ${data.rssi} dBm / SNR: ${data.snr} dB`);
        console.log("==========");
    }

    /**
     * Process des données: Vérifier si la température et l'humidité ne dépassent pas le seuil et stocker les données
     */
    async processSensorData(sensorData) {
        try {
            const sensor = await SensorsService.getSensorByDevEui(sensorData.dev_eui);
            if (!sensor) return;

            // Sauvegarde de la mesure dans la base de donnée
            await MeasuresService.recordMeasurement(
                sensor.id, sensorData.temperature, sensorData.humidity, sensorData.time, sensorData.snr, sensorData.rssi
            );
            // Verifier s'il faut envoyer des alertes
            await MeasuresService.checkAndSendAlerts(sensor, sensorData);
        } catch (dbError) {
            console.error("Erreur lors de l'enregistrement en base de données :", dbError);
        }
    }
}

module.exports = new MQTTService();
