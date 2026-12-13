import mongoose from 'mongoose';
import { DEFAULT_REMINDERS, PRIORITIES, STATUSES } from '../utils/constants.js';

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', maxlength: 2000 },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    priority: { type: String, enum: PRIORITIES, default: 'Medium' },
    status: { type: String, enum: STATUSES, default: 'To Do', index: true },
    startDate: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true, index: true },
    category: { type: String, default: 'General', trim: true, maxlength: 40 },
    completedAt: { type: Date, default: null },

    // Reminder settings (used by the scheduler in Phase 3).
    reminders: { type: [Number], default: DEFAULT_REMINDERS }, // minutes before due date
    remindersSent: { type: [Number], default: [] },
    dueNotified: { type: Boolean, default: false },
    overdueNotified: { type: Boolean, default: false },
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.remindersSent;
        delete ret.dueNotified;
        delete ret.overdueNotified;
        return ret;
      },
    },
  }
);

export default mongoose.model('Task', taskSchema);
