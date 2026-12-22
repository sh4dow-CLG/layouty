const { MongoClient } = require('mongodb');

const client = new MongoClient('mongodb://127.0.0.1:27017');
let db;

async function connectDB() {
    await client.connect();
    db = client.db('chomikowatt');
    console.log('Połączono z MongoDB');
}

function getDB() {
    return db;
}

module.exports = { connectDB, getDB };
