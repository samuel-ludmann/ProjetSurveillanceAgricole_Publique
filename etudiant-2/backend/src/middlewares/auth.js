const jwt = require('jsonwebtoken');

module.exports = {
    is_auth: (req, res, next) => {
        const authHeader = req.headers.authorization;
        if (!authHeader) return res.status(401).json({ error: 'Token manquant' });
        
        const token = authHeader.split(' ')[1];
        
        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
            if (err) return res.status(403).json({ error: 'Token invalide' });
            req.user = decoded;
            next();
        });
    },

    is_admin: (req, res, next) => {
        const authHeader = req.headers.authorization;
        if (!authHeader) return res.status(401).json({ error: 'Token manquant' });
        
        const token = authHeader.split(' ')[1];
        
        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
            if (err) return res.status(403).json({ error: 'Token invalide' });
            if (decoded.isAdmin !== true) return res.status(403).json({ error: 'Accès interdit' });
            req.user = decoded;
            next();
        });
    }
}