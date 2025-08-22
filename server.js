// Load environment variables dari .env
require("dotenv").config();

// Import app Express dari file app.js
const app = require("./app");

// Import semua model dan koneksi Sequelize dari folder models
const db = require("./models");

// Tentukan port server dari environment variable atau default 3001
const PORT = process.env.PORT || 3001;

// Jika bukan di Vercel (serverless), jalankan server normal
if (process.env.NODE_ENV !== "production") {
  // Sinkronisasi database dan jalankan server
  db.sequelize
    .sync({ force: false })
    .then(() => {
      console.log("Database connected and synchronized.");
      app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
      });
    })
    .catch((err) => {
      console.error("Unable to connect to the database:", err);
    });
}

// Export app untuk keperluan serverless function di Vercel
module.exports = app;
