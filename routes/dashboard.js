const express = require('express');
const multer = require('multer');
const path = require('path');
const db = require('../db');
const { isAuthenticated } = require('../middleware/auth');
const router = express.Router();

// Configure Multer for image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'public/uploads/'),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Dashboard Page
router.get('/dashboard', isAuthenticated, async (req, res) => {
    res.render('dashboard', { title: 'Dashboard', username: req.session.username });
});

// Gallery Page
router.get('/gallery', isAuthenticated, async (req, res) => {
    try {
        const [images] = await db.query('SELECT * FROM gallery ORDER BY date DESC');
        res.render('gallery', { title: 'Gallery', images: images });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

router.post('/gallery', isAuthenticated, upload.single('image'), async (req, res) => {
    const { title, description, date } = req.body;
    const image = req.file ? req.file.filename : 'default.jpg';
    const userId = req.session.userId;

    try {
        await db.query(
            'INSERT INTO gallery (title, description, image, date, user_id) VALUES (?, ?, ?, ?, ?)',
            [title, description, image, date, userId]
        );
        res.redirect('/gallery');
    } catch (err) {
        console.error(err);
        res.status(500).send('Error uploading image');
    }
});

module.exports = router;