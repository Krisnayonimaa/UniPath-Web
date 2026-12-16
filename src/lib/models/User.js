import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
    password_hash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student",
    },
    consent_f7_at: {
      type: Date,
      default: null,
    },
    sesi_versi: {
      type: Number,
      default: 0,
    },
    jenis_kelamin: {
      type: String,
      enum: ["L", "P", ""],
      default: "",
    },
    avatar_seed: {
      type: String,
      default: "",
      trim: true,
    },
    avatar_url: {
      type: String,
      default: "",
      trim: true,
    },
    avatar_public_id: {
      type: String,
      default: "",
      trim: true,
    },
    avatar_source: {
      type: String,
      enum: ["inkfolk", "imagekit"],
      default: "inkfolk",
    },
  },
  {
    collection: "users",
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

export const User =
  mongoose.models.User || mongoose.model("User", userSchema);
