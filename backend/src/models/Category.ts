import mongoose, { Schema, Document } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  slug: string;
  icon: string;
  description: string;
  listingCount: number;
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    icon: { type: String, default: 'Building2' },
    description: { type: String, default: '' },
    listingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Index already on slug through unique: true
export const Category = mongoose.model<ICategory>('Category', CategorySchema);

