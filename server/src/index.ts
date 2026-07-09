import cors from "cors";
import express from "express";
import { itemsRouter } from "./routes/items";
import { usersRouter } from "./routes/users";

const app = express();
const port = process.env.PORT ? Number(process.env.PORT) : 4000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/items", itemsRouter);
app.use("/api/users", usersRouter);

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
