const express = require('express');
const { Storage } = require('@google-cloud/storage');
const multer = require('multer');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });
const storage = new Storage();
const bucketName = process.env.BUCKET_NAME;

app.get('/', (req, res) => res.send('API Node.js rodando no Cloud Run!'));

app.post('/upload', upload.single('arquivo'), async (req, res) => {
  try {
    const blob = storage.bucket(bucketName).file(req.file.originalname);
    await blob.save(req.file.buffer);
    res.status(200).json({ mensagem: 'Arquivo salvo no Cloud Storage!', nome: req.file.originalname });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
