// backend/index.js

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectMongo } = require('./config/mongoConfig');
const { connectSQL } = require('./config/sqlConfig');
const rutas = require('./routes/rutas');

const app = express();
const PORT = process.env.PORT || 3000;

// MIDDLEWARES
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002'],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CONECTAR A LAS BASES DE DATOS
async function conectarBaseDatos() {
  try {
    console.log('\n========== INICIANDO CONEXIONES A BDs ==========\n');
    
    await connectMongo();
    await connectSQL();
    
    console.log('\nTODAS LAS BDs CONECTADAS EXITOSAMENTE\n');
  } catch (error) {
    console.error('✗ Error al conectar a las bases de datos:', error.message);
    process.exit(1);
  }
}

// RUTAS
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'API funcionando correctamente',
    timestamp: new Date()
  });
});

app.use('/api', rutas);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Ruta no encontrada',
    ruta: req.originalUrl
  });
});

app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(500).json({
    success: false,
    error: 'Error interno del servidor',
    message: err.message
  });
});

// INICIAR SERVIDOR
async function iniciarServidor() {
  await conectarBaseDatos();

  app.listen(PORT, () => {
    console.log(`\nServidor Express corriendo en http://localhost:${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
    console.log(`Ubicaciones: http://localhost:${PORT}/api/ubicaciones`);
    console.log(`Alertas: http://localhost:${PORT}/api/alertas\n`);
  });
}

iniciarServidor();

module.exports = app;