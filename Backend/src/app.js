const express = require('express');
const cors = require('cors');
require('dotenv').config();
const app = express();
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const logger = require('./config/logger');  // ye missing tha

app.use(helmet());

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';
const allowedOrigins = [
    CLIENT_URL,
    'http://localhost:3000',
    'https://prep-ai-inky-three.vercel.app',
    'https://prep-186srn6u2-theharshitcodes-projects.vercel.app'
].filter(Boolean).map(origin => origin.replace(/\/$/, '').toLowerCase());

const normalizeOrigin = (origin) => {
    if (!origin || typeof origin !== 'string') return '';
    return origin.replace(/\/$/, '').toLowerCase();
};

const isAllowedVercelPreview = (origin) => {
    return /^https?:\/\/[A-Za-z0-9-]+\.vercel\.app$/.test(origin);
};

app.use(cors({
    origin: function (origin, callback) {
        const normalizedOrigin = normalizeOrigin(origin);

        if (!origin) {
            // Allow requests with no origin for non-browser clients like curl or native mobile apps.
            return callback(null, true);
        }

        if (allowedOrigins.includes(normalizedOrigin)) {
            return callback(null, true);
        }

        if (isAllowedVercelPreview(normalizedOrigin)) {
            return callback(null, true);
        }

        return callback(new Error('Not allowed by CORS'), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'] // Allow browser requests with Authorization; cookies require credentials:true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use(cookieParser());

// Routes
const authRoutes = require('./routes/auth.route.js');
const companyRoutes = require('./routes/company.routes');  // ye missing tha

app.get('/api/ping', (req, res) => res.status(200).send('pong'));

app.use('/api/auth', authRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/interview', require('./routes/interview.route.js'));
app.use('/api/payment', require('./routes/payment.routes'));
app.use((err, req, res, next) => {
    console.error(err.stack)
    res.status(err.status || 500).json({ message: err.message || 'Server error' })
})
module.exports = app;