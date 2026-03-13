const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const db = new sqlite3.Database('./citas.db');

// --- TABLAS ---
db.run(`CREATE TABLE IF NOT EXISTS citas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    email TEXT,
    telefono TEXT,
    fecha TEXT NOT NULL,
    hora TEXT NOT NULL,
    motivo TEXT,
    pagado BOOLEAN DEFAULT 0
)`);

db.run(`CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario TEXT NOT NULL,
    password TEXT NOT NULL
)`);

// --- FRENTE: Insertar Usuario por defecto ---
db.get("SELECT * FROM usuarios WHERE usuario = 'admin@psyc.com'", (err, row) => {
    if (!row) {
        db.run("INSERT INTO usuarios (usuario, password) VALUES ('admin@psyc.com', 'admin123')");
    }
});

// --- API LOGIN ---
app.post('/api/login', (req, res) => {
    const { usuario, password } = req.body;
    db.get("SELECT * FROM usuarios WHERE usuario = ? AND password = ?", [usuario, password], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (row) {
            res.json({ success: true, token: 'fake-jwt-token' });
        } else {
            res.status(401).json({ success: false, message: 'Credenciales incorrectas' });
        }
    });
});

// --- API CITAS ---
app.get('/api/citas', (req, res) => {
    db.all('SELECT * FROM citas', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ citas: rows });
    });
});

app.post('/api/citas', (req, res) => {
    const { nombre, email, telefono, fecha, hora, motivo, pagado } = req.body;
    db.run(
        `INSERT INTO citas (nombre, email, telefono, fecha, hora, motivo, pagado) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [nombre, email, telefono, fecha, hora, motivo, pagado],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID });
        }
    );
});

app.put('/api/citas/:id', (req, res) => {
    const { nombre, email, telefono, fecha, hora, motivo, pagado } = req.body;
    db.run(
        `UPDATE citas SET nombre = ?, email = ?, telefono = ?, fecha = ?, hora = ?, motivo = ?, pagado = ? WHERE id = ?`,
        [nombre, email, telefono, fecha, hora, motivo, pagado, req.params.id],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ updated: this.changes });
        }
    );
});

app.delete('/api/citas/:id', (req, res) => {
    db.run('DELETE FROM citas WHERE id = ?', req.params.id, function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ deleted: this.changes });
    });
});

app.listen(5000, () => console.log('Servidor corriendo en puerto 5000'));