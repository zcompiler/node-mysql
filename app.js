const express = require('express');
const session = require('express-session');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// View Engine Setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false } // Set to true if using HTTPS
}));

// Make user available to all views
app.use((req, res, next) => {
    res.locals.user = req.session.userId ? { username: req.session.username } : null;
    next();
});

// Routes
app.use('/', require('./routes/auth'));
app.use('/', require('./routes/dashboard'));

// Default route
app.get('/', (req, res) => {
    res.redirect(req.session.userId ? '/dashboard' : '/login');
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});