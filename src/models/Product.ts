import { model, Schema } from 'mongoose';

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Product Name is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Price is required']
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category ID is required']
    },
    image_url: {
      //type: String, //upload.single
      type: [String] //multiple upload
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false }
  }
);

export default model('Product', productSchema);
