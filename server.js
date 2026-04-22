const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('Public'));
app.use(express.static('Professional'));

const logSchema = new mongoose.Schema({
  topic: String,
  hours: Number,
  date: { type: Date, default: Date.now }
});
const Log = mongoose.model('Log', logSchema);

app.get('/api/logs', async (req, res) => {
  const logs = await Log.find().sort({ date: -1 });
  res.json(logs);
});

app.post('/api/logs', async (req, res) => {
  const log = new Log(req.body);
  await log.save();
  res.json(log);
});

app.delete('/api/logs/:id', async (req, res) => {
  await Log.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Connected!');
    app.listen(process.env.PORT, () => {
      console.log(`🚀 Server running on http://localhost:${process.env.PORT}`);
    });
  })
  .catch(err => console.error('❌ Connection failed:', err));