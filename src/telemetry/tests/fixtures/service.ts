// A small HTTP service for the telemetry test. It logs each request with pino.
import { createServer } from "node:http";
import pino from "pino";

const log = pino();
const server = createServer((req, res) => {
  log.info({ path: req.url }, "fixture request");
  res.writeHead(200, { "content-type": "text/plain" });
  res.end("ok");
});
server.listen(0, "127.0.0.1", () => {
  const address = server.address();
  if (address && typeof address === "object") process.send?.({ port: address.port });
});
