const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');

const { initDB } = require('./db/database');

// Importação das Rotas que criamos
const authRoutes = require('./routes/auth');
const appointmentsRoutes = require('./routes/appointments');

const app = express();
const PORT = process.env.PORT || 3000;
let databaseReady;

// Segurança Básica
app.use(helmet({
  contentSecurityPolicy: false // Desabilitado no ambiente estático para não bloquear scripts locais sem CDN
}));
app.use(cors());
app.use(express.json());

// Servindo Frontend da pasta dedicada public
const publicDir = path.join(__dirname, '../public');
app.use(express.static(publicDir));

// Rotas da API
app.use('/api', async (req, res, next) => {
  if (!databaseReady) {
    databaseReady = initDB();
  }

  try {
    await databaseReady;
    next();
  } catch (err) {
    databaseReady = undefined;
    console.error('Erro ao inicializar o banco de dados:', err);
    res.status(503).json({ error: 'Banco de dados temporariamente indisponível.' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentsRoutes);

// Em ambientes Serverless (Vercel), exportamos o app sem iniciar o servidor.
if (process.env.VERCEL !== '1') {
  app.listen(PORT, () => {
    console.log(`[+] Servidor da FisioVida operando em http://localhost:${PORT}`);
  });
}

// Essencial para o Vercel identificar isso como uma Função Serverless HTTP
module.exports = app;
