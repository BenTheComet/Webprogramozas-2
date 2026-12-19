const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = 3000;

const MONGO_URI = 'mongodb://127.0.0.1:27017/muhely_db';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

mongoose.connect(MONGO_URI)
  .then(() => console.log('Sikeres csatlakozás a MongoDB-hez!'))
  .catch(err => console.error('MongoDB csatlakozási hiba:', err));

// Autó adatmodell
const carSchema = new mongoose.Schema({
  brand: { type: String, required: true, trim: true },
  model: { type: String, required: true, trim: true },
  plate: { type: String, required: true, trim: true, uppercase: true },
  issue: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now }
});

const Car = mongoose.model('Car', carSchema);

// --- API VÉGPONTOK ---

// Összes autó lekérése
app.get('/api/cars', async (req, res) => {
  try {
    const cars = await Car.find().sort({ createdAt: -1 });
    res.json(cars);
  } catch (err) {
    res.status(500).json({ error: 'Hiba a lekérés során.' });
  }
});

// Új autó felvétele
app.post('/api/cars', async (req, res) => {
  try {
    const { brand, model, plate, issue } = req.body;
    if (!brand || !model || !plate || !issue) {
      return res.status(400).json({ error: 'Minden mező kitöltése kötelező.' });
    }

    const newCar = new Car({ brand, model, plate, issue });
    const savedCar = await newCar.save();
    res.status(201).json(savedCar);
  } catch (err) {
    res.status(500).json({ error: 'Hiba a mentés során.' });
  }
});

// Autó adatainak módosítása
app.put('/api/cars/:id', async (req, res) => {
  try {
    const { brand, model, plate, issue } = req.body;
    const updatedCar = await Car.findByIdAndUpdate(
      req.params.id,
      { brand, model, plate, issue },
      { new: true }
    );
    res.json(updatedCar);
  } catch (err) {
    res.status(500).json({ error: 'Hiba a módosítás során.' });
  }
});

// Autó törlése
app.delete('/api/cars/:id', async (req, res) => {
  try {
    await Car.findByIdAndDelete(req.params.id);
    res.json({ message: 'Autó lezárva és törölve.' });
  } catch (err) {
    res.status(500).json({ error: 'Hiba a törlés során.' });
  }
});

app.listen(PORT, () => {
  console.log(`A műhely rendszer fut: http://localhost:${PORT}`);
});