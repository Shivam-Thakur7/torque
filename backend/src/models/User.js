import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true,
      minlength: 6
    },
    role: {
      type: String,
      enum: ["student", "instructor", "admin"],
      default: "student"
    },
    profileImage: {
      type: String,
      default: ""
    },
    documents: [
      {
        title: String,
        fileName: String,
        filePath: String,
        fileType: String,
        uploadedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],
    completedTopics: {
      type: [String],
      default: []
    },
    evaluationHistory: {
      type: [{
        assessmentKey: { type: String, required: true, trim: true },
        assessmentTitle: { type: String, required: true, trim: true },
        score: { type: Number, required: true, min: 0, max: 100 },
        correctAnswers: { type: Number, required: true, min: 0 },
        totalQuestions: { type: Number, required: true, min: 1 },
        completedAt: { type: Date, default: Date.now }
      }],
      default: []
    }
  },
  {
    timestamps: true
  }
);

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Exclude password from toJSON output
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  return user;
};

const User = mongoose.model("User", userSchema);

export default User;

