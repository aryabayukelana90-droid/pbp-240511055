const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    nama: {
      type: String,
      required: [true, "Nama wajib diisi"],
      trim: true,
      minlength: [2, "Nama minimal 2 karakter"],
      maxlength: [100, "Nama maksimal 100 karakter"],
    },
    harga: {
      type: Number,
      required: [true, "Harga wajib diisi"],
      min: [0, "Harga tidak boleh negatif"],
    },
    kategori: {
      type: String,
      default: "umum",
      trim: true,
      lowercase: true,
    },
    // Tambahan (modifikasi): stok barang, harus bilangan bulat >= 0
    stok: {
      type: Number,
      default: 0,
      min: [0, "Stok tidak boleh negatif"],
      validate: {
        validator: Number.isInteger,
        message: "Stok harus berupa bilangan bulat",
      },
    },
  },
  { timestamps: true } // otomatis membuat createdAt & updatedAt
);

module.exports = mongoose.model("Item", itemSchema);
