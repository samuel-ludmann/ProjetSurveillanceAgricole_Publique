const express = require('express');
const UsersService = require('../services/UsersService');
const { is_admin, is_auth } = require('../middlewares/auth');

const router = express.Router();

router.get("/", is_admin, async (req, res) => {
    try {
        const users = await UsersService.getAllUsers();
        return res.status(200).json(users);
    } catch (error) {
        console.error("Erreur lors de la récupération des utilisateurs :", error);
        return res.status(500).json({ error: "Une erreur est survenue lors de la récupération des utilisateurs." });
    }
});

router.delete("/:user_id", is_admin, async(req, res) => {
    var { user_id } = req.params;

    try {
        const result = await UsersService.deleteUser(user_id);
        res.json(result);
    } catch(err) {
        console.error("Erreur lors de la suppression :", err);
        
        if (err.message === 'Aucun utilisateur trouvé.') {
            return res.status(400).json({ error: err.message });
        }
        
        return res.status(500).json({ error: 'Une erreur est survenue lors de la suppression.' });
    }
});

router.put("/:user_id", is_auth, async(req, res) => {
    var { user_id } = req.params;
    var { email, password, farm_name, discord_webhook, telegram_chatid } = req.body;

    if (email === undefined && password === undefined && farm_name === undefined && discord_webhook === undefined && telegram_chatid === undefined) {
        return res.status(400).json({ error: 'Au moins un des champs (email, password, farm_name, discord_webhook, telegram_chatid) est obligatoire.' });
    }

    if (!req.user.isAdmin && user_id != req.user.id )
        return res.status(403).json({ error: 'Accès interdit' });

    try {
        const result = await UsersService.updateUser(user_id, {
            email,
            password,
            farm_name,
            discord_webhook,
            telegram_chatid
        });
        return res.status(200).json(result);
    } catch(err) {
        console.error("Erreur lors de la mise à jour :", err);
        
        if (err.message === 'Aucun utilisateur trouvé') {
            return res.status(404).json({ error: err.message });
        } else if (err.message.includes('obligatoire')) {
            return res.status(400).json({ error: err.message });
        }
        
        return res.status(500).json({ error: 'Une erreur est survenue lors de la mise à jour.' });
    }
})

module.exports = router;