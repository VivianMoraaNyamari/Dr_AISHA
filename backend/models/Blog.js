const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    excerpt: String,
    coverImage: String,
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    tags: [String],
    published: { type: Boolean, default: false },
    slug: { type: String, unique: true },
  },
  { timestamps: true }
);

const newsletterSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    subscribedAt: { type: Date, default: Date.now },
    active: { type: Boolean, default: true },
  }
);

const Blog = mongoose.model('Blog', blogSchema);
const Newsletter = mongoose.model('Newsletter', newsletterSchema);

module.exports = { Blog, Newsletter };
