const express = require('express');
const cors    = require('cors');
const db      = require('./db');

const app = express();
app.use(cors());
app.use(express.json()); // leer body JSON en POST

// GET todos los productos
app.get('/productos', (req, res) => {
  db.query('SELECT * FROM productos', (err, resultados) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(resultados);
  });
});

// GET un producto por ID
app.get('/productos/:id', (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM productos WHERE id = ?', [id], (err, r) => {
    if (err) return res.status(500).json({ error: err.message });
    if (r.length === 0) return res.status(404).json({ error: 'No encontrado' });
    res.json(r[0]);
  });
});

// POST crear producto
app.post('/productos', (req, res) => {
  const { nombre, precio, stock } = req.body;
  const sql = 'INSERT INTO productos (nombre, precio, stock) VALUES (?, ?, ?)';
  db.query(sql, [nombre, precio, stock], (err, r) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id: r.insertId, nombre, precio, stock });
  });
});

// DELETE eliminar producto
app.delete('/productos/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM productos WHERE id = ?', [id], (err, r) => {
    if (err) return res.status(500).json({ error: err.message });
    if (r.affectedRows === 0) return res.status(404).json({ error: 'No encontrado' });
    res.json({ mensaje: 'Eliminado correctamente' });
  });
});

app.listen(3000, () => console.log('Servidor en http://localhost:3000'));