const MQTTService = require('./services/MQTTService');

// Client TTN
MQTTService.connectClient(
    process.env.MQTT_URL, 
    process.env.MQTT_USERNAME, 
    process.env.MQTT_PASSWORD,
    `v3/${process.env.MQTT_USERNAME}/devices/+/up`
);

// Client local
// MQTTService.connectClient(
//     "mqtt://mosquitto:1883", 
//     "admin", 
//     "admin",
//     `up`
// );

module.exports = MQTTService