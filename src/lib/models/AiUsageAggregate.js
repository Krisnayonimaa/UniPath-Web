import mongoose from "mongoose";

const aiUsageAggregateSchema = new mongoose.Schema(
  {
    tanggal: { type: String, required: true, unique: true },
    panggilan_ai: { type: Number, default: 0 },
    fallback_count: { type: Number, default: 0 },
    total_latensi_ms: { type: Number, default: 0 },
    simulasi_snbp: { type: Number, default: 0 },
    simulasi_snbt: { type: Number, default: 0 },
    simulasi_mandiri: { type: Number, default: 0 },
    simulasi_f3: { type: Number, default: 0 },
    share_parent_created: { type: Number, default: 0 },
  },
  {
    collection: "ai_usage_aggregates",
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

export const AiUsageAggregate =
  mongoose.models.AiUsageAggregate ||
  mongoose.model("AiUsageAggregate", aiUsageAggregateSchema);
