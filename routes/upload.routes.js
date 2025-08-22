const express = require("express");
const router = express.Router();
const { upload, supabase } = require("../services/upload.service");
const authMiddleware = require("../middleware/authMiddleware");

// Endpoint untuk upload gambar ke Supabase Storage
router.post(
  "/",
  authMiddleware.verifyToken,
  upload.single("image"),
  async (req, res) => {
    try {
      // Jika tidak ada file yang diupload
      if (!req.file) {
        return res.status(400).json({ error: "Tidak ada file yang diupload" });
      }

      // Generate unique filename
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const fileExtension = req.file.originalname.split(".").pop();
      const fileName = `image-${uniqueSuffix}.${fileExtension}`;

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from("upload") // bucket name from your Supabase storage
        .upload(fileName, req.file.buffer, {
          contentType: req.file.mimetype,
        });

      if (error) {
        console.error("Supabase storage upload error:", error);
        throw error;
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("upload")
        .getPublicUrl(fileName);

      res.status(200).json({
        success: true,
        message: "File berhasil diupload",
        data: {
          filename: fileName,
          originalname: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
          path: urlData.publicUrl,
        },
      });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({
        success: false,
        error: "Gagal mengupload file: " + error.message,
      });
    }
  }
);

module.exports = router;
