import express from "express";
import studentRoutes from "./routes/studentRoutes.js";
import authRouter from "./routes/authRoutes.js";

const app = express();
app.use(express.json());

app.use("/students", studentRoutes);
app.use("/auth", authRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
