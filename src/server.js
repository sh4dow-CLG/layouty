const app = require('./app');
const { connectDB } = require('./db');
const seed = require('./seed');

const PORT = 5000;

connectDB().then(async () => {
    await seed();
    app.listen(PORT, () => {
        console.log(`Serwer działa na http://localhost:${PORT}`);
    });
});
