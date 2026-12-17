import mongoose from "mongoose";

export const connectDB = async () => {
    try {
      await mongoose.connect(process.env.DB_URL);

        console.log("DB Connected successfully");
    } catch (error) {
        console.error("DB Connection Error:", error.message);
        process.exit(1); // Stop the server if DB fails
    }
}
console.log(process.env.DB_URL);
