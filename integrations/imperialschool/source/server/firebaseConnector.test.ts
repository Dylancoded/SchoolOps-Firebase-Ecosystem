import { createHmac } from "node:crypto";
import { once } from "node:events";
import { createServer, type AddressInfo } from "node:http";
import { afterEach, describe, expect, it } from "vitest";
import { publishImperialSignal } from "./firebaseConnector";

const originalUrl = process.env.PORTAL_WEBHOOK_URL;
const originalSecret = process.env.PORTAL_WEBHOOK_SECRET;

afterEach(() => {
  if (originalUrl === undefined) delete process.env.PORTAL_WEBHOOK_URL;
  else process.env.PORTAL_WEBHOOK_URL = originalUrl;
  if (originalSecret === undefined) delete process.env.PORTAL_WEBHOOK_SECRET;
  else process.env.PORTAL_WEBHOOK_SECRET = originalSecret;
});

describe("Imperial Firebase connector", () => {
  it("does not send demo events when the emulator bridge is not configured", async () => {
    delete process.env.PORTAL_WEBHOOK_URL;
    delete process.env.PORTAL_WEBHOOK_SECRET;
    await expect(publishImperialSignal({
      branch: "matoke",
      eventType: "portal.notice",
      entityType: "assignment",
      entityRef: "homework",
      payload: {},
    })).resolves.toBeUndefined();
  });

  it("signs a branch-scoped event and sends it to the local emulator", async () => {
    const secret = "local-test-secret";
    let receivedBody = "";
    let receivedSignature = "";
    const server = createServer((request, response) => {
      request.setEncoding("utf8");
      request.on("data", chunk => { receivedBody += chunk; });
      request.on("end", () => {
        receivedSignature = String(request.headers["x-schoolops-signature"] ?? "");
        response.writeHead(202).end();
      });
    });
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address() as AddressInfo;
    process.env.PORTAL_WEBHOOK_URL = `http://127.0.0.1:${address.port}/api/portal-webhook`;
    process.env.PORTAL_WEBHOOK_SECRET = secret;

    try {
      await publishImperialSignal({
        branch: "ststephen",
        eventType: "grade.below",
        entityType: "grade",
        entityRef: "learner:assessment",
        payload: { score: 42 },
      });
    } finally {
      server.close();
      await once(server, "close");
    }

    const signal = JSON.parse(receivedBody) as Record<string, unknown>;
    expect(signal).toMatchObject({
      tenantId: "imperialeducentre",
      schoolId: "imperial-st-stephen",
      portalId: "imperial-school",
      eventType: "grade.below",
      entityRef: "learner:assessment",
      payload: { score: 42 },
    });
    expect(receivedSignature).toBe(createHmac("sha256", secret).update(receivedBody).digest("hex"));
  });

  it("rejects incomplete or non-local emulator configuration", async () => {
    delete process.env.PORTAL_WEBHOOK_URL;
    process.env.PORTAL_WEBHOOK_SECRET = "local-test-secret";
    await expect(publishImperialSignal({
      branch: "matoke",
      eventType: "portal.action",
      entityType: "payment",
      entityRef: "learner",
      payload: {},
    })).rejects.toThrow("Both PORTAL_WEBHOOK_URL and PORTAL_WEBHOOK_SECRET");

    process.env.PORTAL_WEBHOOK_URL = "https://example.com/portal-webhook";
    await expect(publishImperialSignal({
      branch: "matoke",
      eventType: "portal.action",
      entityType: "payment",
      entityRef: "learner",
      payload: {},
    })).rejects.toThrow("only send events to a local Firebase emulator");
  });
});
