import mongoose from "mongoose";

const topicSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, trim: true },
  title: { type: String, required: true, trim: true },
  category: {
    type: String,
    required: true,
    enum: [
      "auxiliary-power",
      "marine-propulsion",
      "marine-navigation",
      "marine-colregs",
      "marine-safety",
      "marine-regulations"
    ]
  },
  categoryTitle: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  why: { type: String, required: true },
  example: { type: String, required: true },
  expectedOutput: { type: String, required: true },
  commonMistakes: { type: [String], default: [] },
  prerequisites: { type: [String], default: [] },
  related: { type: [String], default: [] },
  exercises: { type: [String], default: [] },
  order: { type: Number, required: true, min: 0 }
}, { timestamps: true, versionKey: false });

topicSchema.index({ category: 1, order: 1 });

export default mongoose.model("Topic", topicSchema);
