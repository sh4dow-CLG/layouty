const { ObjectId } = require('mongodb');
const { getDB } = require('../db');

async function showAdmin(req, res) {
    const db = getDB();
    const hamsters = await db.collection('hamsters').find().sort({ name: 1 }).toArray();
    const reservations = await db.collection('reservations')
        .find({ end: { $gt: new Date() } })
        .sort({ start: 1 })
        .toArray();

    res.render('admin', { title: 'Panel admina', hamsters, reservations });
}

async function addHamster(req, res) {
    const { name, breed, powerW, description } = req.body;
    await getDB().collection('hamsters').insertOne({ name, breed, powerW: Number(powerW), description });
    res.redirect('/admin');
}

async function deleteHamster(req, res) {
    const db = getDB();
    const id = new ObjectId(req.params.id);
    await db.collection('reservations').deleteMany({ hamsterId: id });
    await db.collection('hamsters').deleteOne({ _id: id });
    res.redirect('/admin');
}

async function deleteReservation(req, res) {
    await getDB().collection('reservations').deleteOne({ _id: new ObjectId(req.params.id) });
    res.redirect('/admin');
}

module.exports = { showAdmin, addHamster, deleteHamster, deleteReservation };
