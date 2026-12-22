const express = require('express');
const router = express.Router();

const { showHamsters, showHamster, reserve, showReservations, cancelReservation, setTheme } = require('../controllers/hamsterController.js');
const { showLogin, login, showRegister, register, logout } = require('../controllers/authController.js');
const { requireLogin } = require('../middleware/auth.js');

router.get('/', showHamsters);
router.get('/hamsters/:id', showHamster);
router.post('/reservations', reserve);
router.get('/reservations', requireLogin, showReservations);
router.post('/reservations/:id/cancel', requireLogin, cancelReservation);
router.post('/theme', setTheme);

router.get('/login', showLogin);
router.post('/login', login);
router.get('/register', showRegister);
router.post('/register', register);
router.get('/logout', logout);

module.exports = router;
