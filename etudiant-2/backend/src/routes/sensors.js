const express = require('express');
const { is_auth } = require('../middlewares/auth');
const SensorsService = require('../services/SensorsService');

const router = express.Router();

router.post('/', is_auth, async (req, res) => {
    const { ttn_dev_eui, temperature_threshold, humidity_threshold, description } = req.body;
    const user_id = req.user.id;

    if (!ttn_dev_eui) {
        return res.status(400).json({ error: 'Le champ ttn_dev_eui est obligatoire.' });
    }

    try {
        const result = await SensorsService.createSensor(
            ttn_dev_eui,
            user_id,
            description,
            temperature_threshold,
            humidity_threshold
        );
        return res.status(201).json(result);
    } catch (error) {
        console.error("Erreur lors de l'enregistrement du capteur :", error);
        
        if (error.message === 'Ce capteur est déjà enregistré.') {
            return res.status(409).json({ error: error.message });
        }
        
        return res.status(500).json({ error: "Une erreur est survenue lors de l'enregistrement du capteur." });
    }
});

router.post('/:sensor_id', is_auth, async (req, res) => {
    var { sensor_id } = req.params;
    const user_id = req.user.id;
    const { description, temperature_threshold, humidity_threshold } = req.body;

    // Vérifier qu'au moins un des trois champs est fourni
    if (description === undefined && temperature_threshold === undefined && humidity_threshold === undefined) {
        return res.status(400).json({ error: 'Au moins un des champs (description, temperature_threshold, humidity_threshold) est obligatoire.' });
    }

    try {
        const result = await SensorsService.updateSensor(sensor_id, user_id, {
            description,
            temperature_threshold,
            humidity_threshold
        });
        return res.status(200).json(result);
    } catch (error) {
        console.error("Erreur lors de la mise à jour du capteur :", error);
        
        if (error.message === 'Aucun capteur trouvé') {
            return res.status(404).json({ error: error.message });
        }
        
        return res.status(500).json({ error: "Une erreur est survenue lors de la mise à jour du capteur." });
    }
});

router.get('/', is_auth, async (req,res) => {
    const user_id = req.user.id;

    try {
        const sensors = await SensorsService.getUserSensors(user_id);
        return res.json(sensors);
    } catch (error) {
        console.error("Erreur lors de la lecture des capteurs :", error);
        
        if (error.message === 'Aucun capteur enregistré.') {
            return res.status(400).json({ error: error.message });
        }
        
        return res.status(500).json({ error: "Une erreur est survenue lors de la lecture des capteurs." });
    }
});

router.get('/:sensor_id', is_auth, async (req,res) => {
    const user_id = req.user.id;
    var { sensor_id } = req.params;

    try {
        const sensor = await SensorsService.getSensor(sensor_id, user_id);
        return res.json(sensor);
    } catch (error) {
        console.error("Erreur lors de la lecture du capteur :", error);
        
        if (error.message === 'Aucun capteur enregistré.') {
            return res.status(400).json({ error: error.message });
        }
        
        return res.status(500).json({ error: "Une erreur est survenue lors de la lecture des capteurs." });
    }
});

router.delete('/:sensor_id', is_auth, async(req, res) => {
    const user_id = req.user.id;
    var { sensor_id } = req.params;
    try {
        const result = await SensorsService.deleteSensor(sensor_id, user_id);
        return res.json(result);
    } catch (error) {
        console.error("Erreur lors de la suppression du capteur :", error);
        
        if (error.message === 'Aucun capteur enregistré.') {
            return res.status(400).json({ error: error.message });
        }
        
        return res.status(500).json({ error: "Une erreur est survenue lors de la lecture des capteurs." });
    }
});


module.exports = router;