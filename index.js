require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

// Servir archivos estáticos para que cargue tu index.html unificado
app.use(express.static(__dirname)); 

// ==========================================
// CONEXIONES A LAS BASES DE DATOS
// ==========================================

// 1. Conexión para la Práctica 1 (Productos - base de datos original)
// Si usabas la misma base de datos pero otra tabla, puedes apuntar ambas al mismo pool.
const poolProductos = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: 'mi_api_productos_db', // <-- Ajusta al nombre de tu primera base de datos
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432,
});

// 2. Conexión para la Práctica 2 (Personas - la nueva base de datos)
const poolPersonas = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: 'mi_api_2_db', // <-- Tu nueva base de datos para personas
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432,
});


// ==========================================
// RUTAS DE LA API 1: PRODUCTOS
// ==========================================

// Obtener productos
app.get('/productos', async (req, res) => {
    try {
        // Ajusta "products" por el nombre real de tu tabla de la práctica 1
        const resultado = await poolProductos.query('SELECT * FROM products ORDER BY id DESC'); 
        res.json(resultado.rows);
    } catch (err) {
        console.error('Error en Productos GET:', err.message);
        res.status(500).send('Error en el servidor (Productos)');
    }
});

// Guardar producto
app.post('/productos', async (req, res) => {
    try {
        const { nombre, precio } = req.body;
        const nuevoProducto = await poolProductos.query(
            'INSERT INTO products (nombre, precio) VALUES ($1, $2) RETURNING *',
            [nombre, precio]
        );
        res.json(nuevoProducto.rows[0]);
    } catch (err) {
        console.error('Error en Productos POST:', err.message);
        res.status(500).send('Error en el servidor (Productos)');
    }
});

// Eliminar producto
app.delete('/productos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await poolProductos.query('DELETE FROM products WHERE id = $1', [id]);
        res.json({ mensaje: 'Producto eliminado correctamente' });
    } catch (err) {
        console.error('Error en Productos DELETE:', err.message);
        res.status(500).send('Error en el servidor (Productos)');
    }
});


// ==========================================
// RUTAS DE LA API 2: PERSONAS
// ==========================================

// Obtener personas
app.get('/personas', async (req, res) => {
    try {
        const resultado = await poolPersonas.query('SELECT * FROM persons ORDER BY id DESC');
        res.json(resultado.rows);
    } catch (err) {
        console.error('Error en Personas GET:', err.message);
        res.status(500).send('Error en el servidor (Personas)');
    }
});

// Guardar persona
app.post('/personas', async (req, res) => {
    try {
        const { nombre, apellido_paterno, apellido_materno } = req.body;
        const nuevaPersona = await poolPersonas.query(
            'INSERT INTO persons (nombre, apellido_paterno, apellido_materno) VALUES ($1, $2, $3) RETURNING *',
            [nombre, apellido_paterno, apellido_materno]
        );
        res.json(nuevaPersona.rows[0]);
    } catch (err) {
        console.error('Error en Personas POST:', err.message);
        res.status(500).send('Error en el servidor (Personas)');
    }
});

// Eliminar persona
app.delete('/personas/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await poolPersonas.query('DELETE FROM persons WHERE id = $1', [id]);
        res.json({ mensaje: 'Persona eliminada correctamente' });
    } catch (err) {
        console.error('Error en Personas DELETE:', err.message);
        res.status(500).send('Error en el servidor (Personas)');
    }
});


// ==========================================
// ARRANQUE DEL SERVIDOR
// ==========================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor híbrido corriendo en http://localhost:${PORT}`);
});