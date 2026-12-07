import "dotenv/config";
import { createApp } from "./app.js";
import { connectRedis } from "./redis.js";
import { log } from "./logger.js";

const port = Number(process.env.PORT) || 3000;
const app = createApp();

await connectRedis();

app.listen(port, () => {
  log.info("listening", { port, url: `http://localhost:${port}` });
});
