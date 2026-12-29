const express = require('express');
const admin = require('firebase-admin');

const app = express();
app.use(express.json());

// Lê a chave JSON da variável de ambiente de forma segura
const serviceAccount = JSON.parse(process.env.FIREBASE_CREDENTIALS);
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

app.get('/', (req, res) => {
  res.json({ status: 'API Node.js conectada ao Google Cloud Firestore!' });
});

// Rota para criar um pedido/registro no Firestore
app.post('/tarefas', async (req, res) => {
  try {
    const { titulo, descricao } = req.body;
    const docRef = await db.collection('tarefas').add({
      titulo: titulo || 'Sem título',
      descricao: descricao || '',
      status: 'pendente',
      criadoEm: new Date().toISOString()
    });
    res.status(201).json({ id: docRef.id, mensagem: 'Salvo no Firestore com sucesso!' });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Servidor Node rodando na porta ${PORT}`));
