import mongoose from "mongoose";

const connectDB = async (dbURL) => {
  try {
    await mongoose.connect(dbURL);
    console.log("Connnected to Database successfully");
  } catch (error) {
    console.log(error);
  }
};

export default connectDB;