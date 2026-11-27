import mongoose from 'mongoose';

const publicFieldValues = ['fullName', 'idCardNumber', 'designation', 'photoUrl', 'fatherName', 'phoneNumber', 'dateOfBirth', 'bloodGroup', 'address'];
const employeeSchema = new mongoose.Schema({
  idCardNumber: { type: String, required: true, trim: true, unique: true, maxlength: 60 },
  fullName: { type: String, required: true, trim: true, maxlength: 120 },
  designation: { type: String, required: true, trim: true, maxlength: 120 },
  fatherName: { type: String, required: true, trim: true, maxlength: 120 },
  phoneNumber: { type: String, required: true, trim: true, maxlength: 25 },
  dateOfBirth: { type: Date, required: true },
  bloodGroup: { type: String, required: true, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
  address: { type: String, required: true, trim: true, maxlength: 500 },
  photoUrl: { type: String, default: null },
  publicToken: { type: String, required: true, unique: true, index: true, select: false },
  publicFields: { type: [{ type: String, enum: publicFieldValues }], default: ['fullName', 'idCardNumber', 'designation'] },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

employeeSchema.index({ fullName: 'text', designation: 'text', idCardNumber: 'text' });
export { publicFieldValues };
export default mongoose.model('Employee', employeeSchema);
