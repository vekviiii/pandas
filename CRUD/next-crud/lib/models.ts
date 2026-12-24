import { Schema, model, models, type Model } from "mongoose";

const userSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
});
const employeeSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true },
  role: String,
}, { timestamps: true });
employeeSchema.index({ createdAt: -1, _id: -1 });

type IUser = { email: string; password: string };
type IEmployee = { name: string; email: string; role?: string };

export const User = (models.User as Model<IUser>) || model<IUser>("User", userSchema);
export const Employee =
  (models.Employee as Model<IEmployee>) || model<IEmployee>("Employee", employeeSchema);
