
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');

const contactsRoutes = require('./routes/contacts.routes');
const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');

const requestTimer = require('./middlewares/requestTimer');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(helmet());
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(morgan('dev'));
app.use(express.json());
app.use(requestTimer);

app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Contact Book API con MongoDB funcionando',
  });
});

app.get('/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    status: connected ? 'OK' : 'ERROR',
    database: connected ? 'MongoDB conectado' : 'MongoDB desconectado',
  });
});

app.use('/contacts', contactsRoutes);
app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
