import { EventEmitter } from "node:events";

export type AgentStreamEvent = {
  organizationId: string;
  type: "alert.created" | "run.completed" | "report.created";
  title: string;
  summary: string;
  severity?: string;
  occurredAt: string;
};

const stream = new EventEmitter();
stream.setMaxListeners(0);

export function publishAgentStreamEvent(event: AgentStreamEvent) {
  stream.emit("agent", event);
}

export function subscribeAgentStream(listener: (event: AgentStreamEvent) => void) {
  stream.on("agent", listener);
  return () => stream.off("agent", listener);
}
