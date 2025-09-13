// 47. MongoDB: connect
import mongoose from"mongoose";

mongoose.connect("mongodb://localhost:27017/app")
  .then(() => console.log("Connected to MongoDB"))
  .catch(err => console.error("Connection error:", err));

// 48. Mongoose: Schema
const userSchema = new mongoose.Schema({
  email: { type: String, unique: true },
  createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model("User", userSchema);
await User.deleteMany({});

const newUser1 = new User({ email: "user1@example.com" });
await newUser1.save();

// 49. Mongoose: CRUD
const newUser2 = new User({ email: "user2@example.com" });
await newUser2.save();

const found = await User.findOne({ email: "user2@example.com" });
console.log("Found:", found);

await User.updateOne({ email: "user2@example.com" }, { email: "new@example.com" });
console.log("Updated user2@example.com -> new@example.com");

await User.deleteOne({ email: "new@example.com" });
console.log("Deleted user with email new@example.com");

// 50. Mongoose: Validation
const userSchema2 = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  createdAt: { type: Date, default: Date.now }
});

// 51. Mongoose: Index
userSchema2.index({ email: 1, createdAt: -1 });

// 52. Mongo aggregation
const orderSchema = new mongoose.Schema({
  status: String,
  amount: Number,
  createdAt: { type: Date, default: Date.now }
});

const Order = mongoose.model("Order", orderSchema);
await Order.deleteMany({});

await Order.insertMany([
  { status: "pending", amount: 100 },
  { status: "completed", amount: 200 },
  { status: "pending", amount: 50 },
  { status: "completed", amount: 150 },
  { status: "canceled", amount: 70 }
]);

const result = await Order.aggregate([
  {
    $group: {
      _id: "$status",
      total: { $sum: "$amount" }
    }
  }
]);
console.log("Aggregation result:", result);

// 53. Mongo transactions (session)
const session = await mongoose.startSession();
session.startTransaction();

try {
  await Collection.insertMany([{ name: "A" }, { name: "B" }], { session });
  await session.commitTransaction();
} catch (err) {
  await session.abortTransaction();
} finally {
  session.endSession();
}
await mongoose.disconnect();