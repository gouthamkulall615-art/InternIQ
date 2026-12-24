import mongoose from 'mongoose';

const analysisUsageSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  day: { type: String, required: true },
  count: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

analysisUsageSchema.index({ userId: 1, day: 1 }, { unique: true });

const AnalysisUsage = mongoose.model('AnalysisUsage', analysisUsageSchema);
export default AnalysisUsage;
