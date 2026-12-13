import mongoose from "mongoose";

const shareLinkSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    token_acak: {
      type: String,
      required: true,
      unique: true,
      minlength: 32,
      maxlength: 64,
    },
    bagian_dibagikan: {
      type: [String],
      default: ["zona", "portofolio", "skenario_f3", "rencana_b"],
    },
    is_revoked: {
      type: Boolean,
      default: false,
    },
    kedaluwarsa_at: {
      type: Date,
      required: true,
    },
  },
  {
    collection: "share_links",
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

export const ShareLink =
  mongoose.models.ShareLink || mongoose.model("ShareLink", shareLinkSchema);
