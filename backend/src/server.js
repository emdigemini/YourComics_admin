import app from "./app.js";
import CONNECT_DB from "./config/db.js";

const PORT = process.env.PORT;

(async () => {
  try {
    await CONNECT_DB();
    app.listen(PORT, () => console.log(`Server started on PORT: `, PORT));
  } catch (err) {
    console.log("Server failed to start", err);
    process.exit(1);
  }
})();