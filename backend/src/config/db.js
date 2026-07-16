import mongoose from "mongoose";

const CONNECT_DB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log("MONGODB CONNECTED SUCCESSFULLY.");
  } catch (err) {
    console.log("ERROR CONNECTING TO DATABASE", err);
    process.exit(1);
  }
}

export default CONNECT_DB