
require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');
const seedInitialData = require('./data/initialData');

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await connectDB();

    await seedInitialData();

    app.listen(PORT, () => {
      console.log(`Servidor ejecutándose en el puerto ${PORT}`);
    });
  } catch (error) {
    console.error('Error al iniciar el servidor:', error.message);
    process.exit(1);
  }
}

startServer();
