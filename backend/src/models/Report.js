import mongoose from 'mongoose';

const ReportSchema = new mongoose.Schema(
  {
    type: { type: String, required: true }, // e.g., SALES_SUMMARY, INVENTORY_STOCK
    title: { type: String, required: true },
    params: { type: Object, default: {} },
    filePath: { type: String, required: true },
    fileName: { type: String, required: true },
    size: { type: Number, default: 0 },
    mime: { type: String, default: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }
  },
  { timestamps: true }
);

export default mongoose.model('Report', ReportSchema);
