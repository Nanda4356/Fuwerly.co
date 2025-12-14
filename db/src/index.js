import express from "express";
import cors from "cors";
import multer from "multer";
import pkg from "pg";

const { Pool } = pkg;
const app = express();

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));

app.use(express.json());

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "fuwerly_db",
  password: "NandaImoet",
  port: 5432,
});

pool.connect((err, client, release) => {
  if (err) console.error('❌ Error connecting to database:', err.stack);
  else {
    console.log('✅ Database connected successfully');
    release();
  }
});

const upload = multer({ storage: multer.memoryStorage() });

// =====================
// GET ALL PRODUCTS
// =====================
app.get("/dashboard/products", async (req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM "Product" ORDER BY id DESC`);
    const products = result.rows.map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      tags: Array.isArray(p.tags) ? p.tags : [],
      image: p.image ? Buffer.from(p.image).toString("base64") : null,
      deskripsi: p.deskripsi || "",
      createdat: p.createdat || p.createdat,
    }));
    console.log(`✅ GET products: ${products.length} items`);
    res.json(products);
  } catch (err) {
    console.error('❌ GET products error:', err);
    res.status(500).json({ error: err.message });
  }
});

// =====================
// CREATE PRODUCT
// =====================
app.post("/dashboard/products", upload.single("image"), async (req, res) => {
  try {
    const { name, price, tags, deskripsi } = req.body;

    if (!name || !price) {
      return res.status(400).json({ error: "Name dan price wajib diisi" });
    }

    if (!req.file) {
      return res.status(400).json({ error: "Image wajib diupload" });
    }

    const imageBuffer = req.file.buffer;
    const parsedTags = tags ? tags.split(",").map(t => t.trim()).filter(t => t) : [];

    const result = await pool.query(
      `INSERT INTO "Product" (name, price, tags, image, deskripsi)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, Number(price), parsedTags, imageBuffer, deskripsi || ""]
    );

    const newProduct = result.rows[0];
    newProduct.image = newProduct.image ? Buffer.from(newProduct.image).toString("base64") : null;
    newProduct.tags = Array.isArray(newProduct.tags) ? newProduct.tags : [];

    console.log('✅ Product created:', newProduct.id);
    res.status(201).json(newProduct);
  } catch (err) {
    console.error('❌ POST product error:', err);
    res.status(500).json({ error: err.message });
  }
});

// =====================
// UPDATE PRODUCT
// =====================
app.put("/dashboard/products/:id", upload.single("image"), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, tags, deskripsi } = req.body;

    const existing = await pool.query(`SELECT * FROM "Product" WHERE id=$1`, [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    const product = existing.rows[0];

    const newName = name || product.name;
    const newPrice = price ? Number(price) : product.price;
    const newTags = tags ? tags.split(",").map(t => t.trim()).filter(t => t) : (product.tags || []);
    const newImage = req.file ? req.file.buffer : product.image;
    const newdeskripsi = deskripsi !== undefined ? deskripsi : product.deskripsi || "";

    const result = await pool.query(
      `UPDATE "Product"
       SET name=$1, price=$2, tags=$3, image=$4, deskripsi=$5
       WHERE id=$6
       RETURNING *`,
      [newName, newPrice, newTags, newImage, newdeskripsi, id]
    );

    const updatedProduct = result.rows[0];
    updatedProduct.image = updatedProduct.image ? Buffer.from(updatedProduct.image).toString("base64") : null;
    updatedProduct.tags = Array.isArray(updatedProduct.tags) ? updatedProduct.tags : [];

    console.log('✅ Product updated:', id);
    res.json(updatedProduct);
  } catch (err) {
    console.error('❌ PUT product error:', err);
    res.status(500).json({ error: err.message });
  }
});

// =====================
// DELETE PRODUCT
// =====================
app.delete("/dashboard/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`DELETE FROM "Product" WHERE id=$1 RETURNING id`, [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    console.log('✅ Product deleted:', id);
    res.json({ success: true, id });
  } catch (err) {
    console.error('❌ DELETE product error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// =====================
// CREATE CONTACT MESSAGE
// =====================
app.post("/contact", async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: "Semua field wajib diisi" });
    }

    const result = await pool.query(
      `INSERT INTO "ContactMessage" (name, email, message)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name, email, message]
    );

    console.log("📩 Pesan baru masuk:", result.rows[0].id);

    res.status(201).json({ success: true });
  } catch (err) {
    console.error("❌ POST contact error:", err);
    res.status(500).json({ error: err.message });
  }
});

// =====================
// GET SEMUA PESAN CONTACT
// =====================
app.get("/dashboard/contacts", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, message, "createdat"
       FROM "ContactMessage"
       ORDER BY id DESC`
    );

    console.log(`✅ GET contacts: ${result.rows.length} items`);
    res.json(result.rows);
  } catch (err) {
    console.error("❌ GET contacts error:", err);
    res.status(500).json({ error: err.message });
  }
});

// =====================
// DELETE CONTACT MESSAGE
// =====================
app.delete("/dashboard/contacts/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({ error: "Invalid contact ID" });
    }

    const result = await pool.query(
      `DELETE FROM "ContactMessage" WHERE id=$1 RETURNING id`,
      [parseInt(id)]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Message not found" });
    }

    console.log('✅ Contact message deleted:', id);
    res.json({ success: true, id: parseInt(id) });
  } catch (err) {
    console.error('❌ DELETE contact error:', err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = 2000;
app.listen(PORT, () => {
  console.log(`🚀 API running at http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});