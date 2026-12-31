const express = require('express');
const admin = require('firebase-admin');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
app.set('trust proxy', 1); // Necessário para identificar o IP real atrás do proxy do Render
app.use(helmet()); // Protege cabeçalhos HTTP contra vulnerabilidades web
app.use(express.json({ limit: '10kb' })); // Evita ataques de payload gigante

// Rate Limiting: máximo de 15 requisições por minuto por IP
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  message: { erro: 'Muitas requisicoes deste IP. Tente novamente em 1 minuto.' }
});
app.use(limiter);

// Inicializa Firebase Admin via variável de ambiente
const serviceAccount = JSON.parse(process.env.FIREBASE_CREDENTIALS);
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});
const db = admin.firestore();

// Middleware de Autenticação por API Key
const autenticarApiKey = (req, res, next) => {
  const chaveRecebida = req.headers['x-api-key'] || req.query.key;
  const chaveCorreta = process.env.API_SECRET_KEY;

  if (!chaveCorreta || chaveRecebida !== chaveCorreta) {
    return res.status(401).json({ erro: 'Acesso negado: API Key invalida ou ausente.' });
  }
  next();
};

// Rota pública apenas para monitoramento
app.get('/', (req, res) => {
  res.json({ status: 'API Node.js protegida (Helmet + RateLimit + API Key) online!' });
});

// Rotas protegidas (exigem a chave secreta)
app.get('/criar-teste', autenticarApiKey, async (req, res) => {
  try {
    const docRef = await db.collection('tarefas').add({
      titulo: 'Criado com Seguranca (API Key)',
      descricao: 'Registro autenticado no Firestore',
      status: 'pendente',
      criadoEm: new Date().toISOString()
    });
    res.status(201).json({ id: docRef.id, mensagem: 'Salvo com seguranca no Firestore!' });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/tarefas', autenticarApiKey, async (req, res) => {
  try {
    const { titulo, descricao } = req.body;
    if (!titulo || typeof titulo !== 'string') {
      return res.status(400).json({ erro: 'O campo titulo e obrigatorio.' });
    }
    const docRef = await db.collection('tarefas').add({
      titulo: titulo.trim(),
      descricao: typeof descricao === 'string' ? descricao.trim() : '',
      status: 'pendente',
      criadoEm: new Date().toISOString()
    });
    res.status(201).json({ id: docRef.id, mensagem: 'Salvo com seguranca no Firestore!' });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Servidor Node seguro rodando na porta ${PORT}`));
