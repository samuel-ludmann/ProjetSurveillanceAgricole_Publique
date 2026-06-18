require('dotenv').config({quiet: true});

const express = require('express');
const cors = require('cors');
const app = express();

const {is_auth, is_admin} = require('./middlewares/auth');
const AuthService = require('./services/AuthService');

const PORT = process.env.PORT || 3000;

require('./database');
const MQTTService = require('./mqtt.js');

app.use((req, res, next) => {
    const timestamp = new Date().toLocaleString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
    console.log(`[HTTP] ${timestamp} | ${req.method} ${req.originalUrl}`);

    next();
});

app.use(cors())
app.use(express.json());

var authRoutes = require('./routes/auth');
var measuresRoutes = require('./routes/measures');
var sensorsRoutes = require('./routes/sensors.js');
var usersRoutes = require('./routes/users.js');

app.use('/auth', authRoutes);
app.use('/measures', measuresRoutes);
app.use('/sensors', sensorsRoutes);
app.use('/users', usersRoutes);

app.get('/protected', is_auth, (req, res) => {
    res.json({ message: 'Accès autorisé', user: req.user });
});

app.get('/protected-admin', is_admin, (req, res) => {
    res.json({ message: 'Accès admin autorisé', user: req.user });
});

app.get('/', (req, res) => {
    res.send("hello world");
});

app.listen(PORT, async () => {
    await AuthService.initializeDefaultAdmin();
    console.log(`Serveur démarré sur le port  ${PORT}`);
});