import mongoose from "mongoose";

const mapelPendukungTkaSchema = new mongoose.Schema(
  {
    prodi_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Prodi",
      default: null,
    },
    kode_prodi: { type: String, trim: true, index: true },
    nama_prodi: { type: String, required: true, trim: true, index: true },
    rumpun: { type: String, default: "", trim: true },
    mapel_pendukung: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 2,
        message: "Maksimal 2 mapel pendukung TKA per prodi.",
      },
    },
    sumber: {
      type: String,
      default: "Kepmendikdasmen 102/M/2025",
      trim: true,
    },
  },
  {
    collection: "mapel_pendukung_tka",
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

export const MapelPendukungTka =
  mongoose.models.MapelPendukungTka ||
  mongoose.model("MapelPendukungTka", mapelPendukungTkaSchema);
