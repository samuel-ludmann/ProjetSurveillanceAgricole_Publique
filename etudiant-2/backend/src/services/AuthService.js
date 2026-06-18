const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { pool } = require('../database');

class AuthService {
    /**
     * Enregistre un nouvel utilisateur
     */
    async registerUser(email, password) {
        // Vérifier si l'utilisateur existe déjà
        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (existingUser.length > 0) {
            throw new Error('Cet email est déjà utilisé.');
        }

        // Hasher le mot de passe
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insérer l'utilisateur
        await pool.query(
            "INSERT INTO users(email, password) VALUES (?, ?)",
            [email, hashedPassword]
        );

        return { message: 'Utilisateur créé avec succès.' };
    }

    /**
     * Enregistre un nouvel administrateur
     */
    async registerAdmin(email, password) {
        // Vérifier si l'admin existe déjà
        const existingAdmin = await pool.query(
            "SELECT id FROM admins WHERE email = ?",
            [email]
        );

        if (existingAdmin.length > 0) {
            throw new Error('Cet email est déjà utilisé.');
        }

        // Hasher le mot de passe
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insérer l'admin
        await pool.query(
            "INSERT INTO admins(email, password) VALUES (?, ?)",
            [email, hashedPassword]
        );

        return { message: 'Admin créé avec succès.' };
    }

    /**
     * Authentifie un utilisateur et retourne un JWT
     */
    async login(email, password) {
        // Chercher l'utilisateur
        let user = await pool.query(
            "SELECT id, email, password FROM users WHERE email = ?",
            [email]
        );

        let isAdmin = false;

        // Si pas trouvé, chercher un admin
        if (user.length === 0) {
            user = await pool.query(
                "SELECT id, email, password FROM admins WHERE email = ?",
                [email]
            );
            isAdmin = true;

            if (user.length === 0) {
                throw new Error('Utilisateur introuvable.');
            }
        }

        // Vérifier le mot de passe
        const isValid = await bcrypt.compare(password, user[0].password);
        if (!isValid) {
            throw new Error('Mot de passe incorrect.');
        }

        // Créer le JWT
        const token = jwt.sign(
            { id: user[0].id, email: user[0].email, isAdmin },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        return { token, isAdmin };
    }

    /**
     * Crée l'admin par défaut s'il n'existe pas
     */
    async initializeDefaultAdmin() {
        const adminCount = await pool.query(
            "SELECT id FROM admins LIMIT 1"
        );

        if (adminCount.length === 0 && process.env.DEFAULT_ADMIN_EMAIL && process.env.DEFAULT_ADMIN_PASSWORD) {
            const hashedPassword = await bcrypt.hash(process.env.DEFAULT_ADMIN_PASSWORD, 10);
            await pool.query(
                "INSERT INTO admins(email, password) VALUES (?, ?)",
                [process.env.DEFAULT_ADMIN_EMAIL, hashedPassword]
            );
            console.log(`Admin par défaut créé: ${process.env.DEFAULT_ADMIN_EMAIL}`);
        }
    }
}

module.exports = new AuthService();
