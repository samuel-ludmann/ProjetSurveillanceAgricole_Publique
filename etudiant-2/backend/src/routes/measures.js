const express = require('express');
const { is_auth } = require('../middlewares/auth');
const MeasuresService = require('../services/MeasuresService');

const router = express.Router();

router.get('/:sensor_id', is_auth, async (req,res) => {
    var { sensor_id } = req.params;
    const user_id = req.user.id;

    try {
        const measures = await MeasuresService.getMeasuresBySensor(sensor_id, user_id);
        res.json(measures);
    } catch (error) {
        console.error("Erreur lors de la lecture des mesures :", error);
        
        if (error.message === "Accès interdit") {
            return res.status(403).json({ error: error.message });
        } else if (error.message === "Aucune mesures") {
            return res.status(404).json({ error: error.message });
        }
        
        return res.status(500).json({ error: "Une erreur est survenue lors de la lecture des capteurs." });
    }
})

module.exports = router;