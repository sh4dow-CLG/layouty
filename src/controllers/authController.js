const bcrypt = require('bcrypt');
const { getDB } = require('../db');

function showLogin(req, res) {
    res.render('login', { title: 'Logowanie', layout: 'layouts/auth' });
}

async function login(req, res) {
    const { username, password } = req.body;
    const user = await getDB().collection('users').findOne({ username });

    if (user && await bcrypt.compare(password, user.password)) {
        const draft = req.cookies.reservationDraft ? JSON.parse(req.cookies.reservationDraft) : null;
        req.session.regenerate(() => {
            req.session.user = { username: user.username, role: user.role };
            res.redirect(draft ? `/hamsters/${draft.hamsterId}` : '/');
        });
    } else {
        res.render('login', { title: 'Logowanie', layout: 'layouts/auth', error: "Błędne dane!" });
    }
}

function showRegister(req, res) {
    res.render('register', { title: 'Rejestracja', layout: 'layouts/auth' });
}

async function register(req, res) {
    const { username, password } = req.body;
    const users = getDB().collection('users');

    if (!username || !password || password.length < 6) {
        return res.render('register', { title: 'Rejestracja', layout: 'layouts/auth', error: "Podaj login i hasło (min. 6 znaków)." });
    }
    if (await users.findOne({ username })) {
        return res.render('register', { title: 'Rejestracja', layout: 'layouts/auth', error: "Taki login jest już zajęty." });
    }

    await users.insertOne({ username, password: await bcrypt.hash(password, 10), role: 'user' });
    res.redirect('/login');
}

function logout(req, res) {
    req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.redirect('/');
    });
}

module.exports = { showLogin, login, showRegister, register, logout };
