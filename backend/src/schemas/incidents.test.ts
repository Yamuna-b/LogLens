import { describe, expect, it } from "vitest";
import { buildIncidentWhere, createIncidentSchema, incidentsQuerySchema } from "./incidents.js";

describe("createIncidentSchema", () => {
  it("accepts a valid incident", () => {
    const parsed = createIncidentSchema.safeParse({
      title: "Checkout timeouts",
      serviceName: "payments",
      severity: "P1",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects an empty title", () => {
    const parsed = createIncidentSchema.safeParse({
      title: "",
      serviceName: "payments",
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects an unknown severity", () => {
    const parsed = createIncidentSchema.safeParse({
      title: "x",
      serviceName: "payments",
      severity: "P0",
    });
    expect(parsed.success).toBe(false);
  });
});

describe("incident filters", () => {
  it("builds a where clause from status and severity", () => {
    const query = incidentsQuerySchema.parse({ status: "OPEN", severity: "P1" });
    expect(buildIncidentWhere(query)).toEqual({ status: "OPEN", severity: "P1" });
  });
});
