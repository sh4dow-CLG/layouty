const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const path = require('path');

const hamsterRouter = require('./routes/hamsterRoutes');
const adminRouter = require('./routes/adminRoutes');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(expressLayouts);
app.set('layout', 'layouts/main');

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(session({
    secret: "dev_secret",
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true }
}));

app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    res.locals.theme = req.cookies.theme === 'dark' ? 'dark' : 'light';
    res.locals.formatDate = (date) => new Date(date).toLocaleString('pl-PL', { dateStyle: 'short', timeStyle: 'short' });
    next();
});

app.use('/', hamsterRouter);
app.use('/admin', adminRouter);

module.exports = app;
