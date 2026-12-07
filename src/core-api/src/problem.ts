// RFC 9457 problem details for every error response.
import type { FastifyReply } from "fastify";

const TITLES: Record<number, string> = {
  400: "Bad Request", 404: "Not Found", 409: "Conflict", 500: "Internal Server Error",
};

export function sendProblem(reply: FastifyReply, status: number, detail?: string) {
  return reply
    .code(status)
    .type("application/problem+json")
    .send({ type: "about:blank", title: TITLES[status] ?? "Error", status, ...(detail ? { detail } : {}) });
}
