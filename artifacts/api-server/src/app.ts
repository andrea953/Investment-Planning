import express, { type Express } from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const candidatePublicDirs = [
  path.resolve(currentDir, "../../best-worst-returns/dist/public"),
  path.resolve(currentDir, "../../../best-worst-returns/dist/public"),
  path.resolve(process.cwd(), "artifacts/best-worst-returns/dist/public"),
];
const frontendDistDir = candidatePublicDirs.find((dir) => fs.existsSync(dir));

if (frontendDistDir) {
  app.use(express.static(frontendDistDir));
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api")) {
      return res.sendFile(path.join(frontendDistDir, "index.html"));
    }
    return next();
  });
}

export default app;
