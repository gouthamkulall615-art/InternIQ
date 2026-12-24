import mongoose from 'mongoose';

const resumeBuilderAiUsageSchema = new mongoose.Schema({
  scope: { type: String, required: true },
  period: { type: String, required: true },
  count: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

resumeBuilderAiUsageSchema.index({ scope: 1, period: 1 }, { unique: true });

const ResumeBuilderAiUsage = mongoose.model('ResumeBuilderAiUsage', resumeBuilderAiUsageSchema);
export default ResumeBuilderAiUsage;
