const mongoose = require('mongoose');

// One document per sequence. $inc is atomic, so two requests never get the same number.
const counterSchema = new mongoose.Schema({ _id: String, seq: Number }, { versionKey: false });

counterSchema.statics.nextProductId = async function (highestExistingId) {
  // Never start below the ids already in use (for example the seeded ones)
  await this.updateOne({ _id: 'productId' }, { $max: { seq: highestExistingId } }, { upsert: true });
  const counter = await this.findByIdAndUpdate('productId', { $inc: { seq: 1 } }, { new: true });
  return counter.seq;
};

module.exports = mongoose.model('Counter', counterSchema);
