const express = require('express');
const AuthService = require('../services/AuthService');
const { is_admin } = require('../middlewares/auth')

const router = express.Router();

// Inscription utilisateur
router.post('/register', is_admin, async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Email et mot de passe sont obligatoires.' });
    }

    try {
        const result = await AuthService.registerUser(email, password);
        return res.status(201).json(result);
    } catch (error) {
        console.error("Erreur lors de l'inscription :", error);
        return res.status(409).json({ error: error.message });
    }
});

// Inscription admin
router.post('/register-admin', is_admin, async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Email et mot de passe sont obligatoires.' });
    }

    try {
        const result = await AuthService.registerAdmin(email, password);
        return res.status(201).json(result);
    } catch (error) {
        console.error("Erreur lors de la création de l'admin :", error);
        return res.status(409).json({ error: error.message });
    }
});

// Connexion
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Email et mot de passe sont obligatoires.' });
    }

    try {
        const result = await AuthService.login(email, password);
        return res.json(result);
    } catch (error) {
        console.error("Erreur lors de la connexion :", error);
        
        if (error.message === 'Utilisateur introuvable.') {
            return res.status(404).json({ error: error.message });
        } else if (error.message === 'Mot de passe incorrect.') {
            return res.status(401).json({ error: error.message });
        }
        
        return res.status(500).json({ error: 'Une erreur est survenue lors de la connexion.' });
    }
});


module.exports = router;
