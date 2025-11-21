
import app from "./app.js";
import { sequelize } from "./config/database.js";
import "./db/models/index.js";


const PORT = process.env.PORT || 4000;

(async () => {
  try {
    await sequelize.authenticate();
    console.log("Database connected successfully.");
  }catch (error) {
    console.error("Unable to connect to the database:", error);
    process.exit(1);
  }
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })();