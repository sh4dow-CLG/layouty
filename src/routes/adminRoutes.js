const express = require('express');
const router = express.Router();

const { showAdmin, addHamster, deleteHamster, deleteReservation } = require('../controllers/adminController.js');
const { requireAdmin } = require('../middleware/auth.js');

router.get('/', requireAdmin, showAdmin);
router.post('/hamsters', requireAdmin, addHamster);
router.post('/hamsters/:id/delete', requireAdmin, deleteHamster);
router.post('/reservations/:id/delete', requireAdmin, deleteReservation);

module.exports = router;
