// Fungsi bantu kecil agar route tetap rapi & aman.

/** Ambil hanya field yang diizinkan dari body (mencegah mass-assignment, mis. _id/createdAt). */
function pick(obj, keys) {
  const hasil = {};
  if (!obj || typeof obj !== "object") return hasil;
  for (const k of keys) {
    if (Object.prototype.hasOwnProperty.call(obj, k)) hasil[k] = obj[k];
  }
  return hasil;
}

/** Escape karakter spesial regex untuk fitur pencarian ?cari= */
function escapeRegex(teks) {
  return String(teks).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** ObjectId MongoDB = 24 karakter heksadesimal. */
function isValidId(id) {
  return /^[0-9a-fA-F]{24}$/.test(String(id));
}

/** Ubah error Mongoose menjadi pesan yang ramah dibaca. */
function formatError(err) {
  if (err && err.name === "ValidationError" && err.errors) {
    return Object.values(err.errors)
      .map((e) =>
        e.name === "CastError"
          ? `${e.path} harus bertipe ${String(e.kind).toLowerCase()}`
          : e.message
      )
      .join("; ");
  }
  if (err && err.name === "CastError") {
    return `${err.path} harus bertipe ${String(err.kind).toLowerCase()}`;
  }
  return err && err.message ? err.message : "Terjadi kesalahan pada server";
}

/** Error input → 400, selain itu → 500. */
function statusFor(err) {
  return err && (err.name === "ValidationError" || err.name === "CastError") ? 400 : 500;
}

module.exports = { pick, escapeRegex, isValidId, formatError, statusFor };
