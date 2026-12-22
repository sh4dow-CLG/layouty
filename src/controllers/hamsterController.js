const { ObjectId } = require('mongodb');
const { getDB } = require('../db');

async function showHamsters(req, res) {
    const hamsters = await getDB().collection('hamsters').find().sort({ name: 1 }).toArray();
    res.render('index', { title: 'Chomiki', hamsters });
}

async function renderHamster(req, res, id, error) {
    if (!ObjectId.isValid(id)) {
        return res.status(404).send('Nie znaleziono chomika');
    }
    const db = getDB();
    const hamster = await db.collection('hamsters').findOne({ _id: new ObjectId(id) });
    if (!hamster) {
        return res.status(404).send('Nie znaleziono chomika');
    }

    const reservations = await db.collection('reservations')
        .find({ hamsterId: hamster._id, end: { $gt: new Date() } })
        .sort({ start: 1 })
        .toArray();

    const draft = req.cookies.reservationDraft ? JSON.parse(req.cookies.reservationDraft) : {};
    const form = error ? req.body : (draft.hamsterId === id ? draft : {});

    res.render('hamster', { title: hamster.name, hamster, reservations, form, error });
}

function showHamster(req, res) {
    return renderHamster(req, res, req.params.id);
}

async function reserve(req, res) {
    const { hamsterId, startDate, startTime, endDate, endTime, note } = req.body;

    if (!ObjectId.isValid(hamsterId)) {
        return res.status(404).send('Nie znaleziono chomika');
    }

    if (!req.session.user) {
        res.cookie('reservationDraft', JSON.stringify({ hamsterId, startDate, startTime, endDate, endTime, note }), {
            maxAge: 1000 * 60 * 60 * 24 * 7,
            httpOnly: false
        });
        return res.redirect('/login');
    }

    const start = new Date(`${startDate}T${startTime}`);
    const end = new Date(`${endDate}T${endTime}`);

    if (isNaN(start) || isNaN(end) || start >= end) {
        return renderHamster(req, res, hamsterId, "Koniec rezerwacji musi być później niż początek.");
    }
    if (start < new Date()) {
        return renderHamster(req, res, hamsterId, "Nie można rezerwować w przeszłości.");
    }

    const reservations = getDB().collection('reservations');
    const conflict = await reservations.findOne({
        hamsterId: new ObjectId(hamsterId),
        start: { $lt: end },
        end: { $gt: start }
    });
    if (conflict) {
        return renderHamster(req, res, hamsterId, "Ten chomik jest już zajęty w tym terminie.");
    }

    await reservations.insertOne({
        hamsterId: new ObjectId(hamsterId),
        username: req.session.user.username,
        start,
        end,
        note
    });
    res.clearCookie('reservationDraft');
    res.redirect('/reservations');
}

async function showReservations(req, res) {
    const db = getDB();
    const reservations = await db.collection('reservations')
        .find({ username: req.session.user.username, end: { $gt: new Date() } })
        .sort({ start: 1 })
        .toArray();
    const hamsters = await db.collection('hamsters').find().toArray();

    res.render('reservations', { title: 'Moje rezerwacje', reservations, hamsters });
}

async function cancelReservation(req, res) {
    await getDB().collection('reservations').deleteOne({
        _id: new ObjectId(req.params.id),
        username: req.session.user.username
    });
    res.redirect('/reservations');
}

function setTheme(req, res) {
    const { theme } = req.body;
    res.cookie('theme', theme === 'dark' ? 'dark' : 'light', {
        maxAge: 1000 * 60 * 60 * 24 * 365,
        httpOnly: false
    });
    res.redirect(req.get('Referrer') || '/');
}

module.exports = { showHamsters, showHamster, reserve, showReservations, cancelReservation, setTheme };
