import crypto from "node:crypto";
import { Hono } from "hono";
import { db, desc, feedbackInquiries } from "@repo/db";
import { feedbackInquirySchema } from "@repo/shared";

export const feedbackRoutes = new Hono()
  .get("/", async (c) => {
    const items = await db
      .select()
      .from(feedbackInquiries)
      .orderBy(desc(feedbackInquiries.createdAt))
      .limit(50);
    return c.json({ ok: true as const, data: items });
  })
  .post("/", async (c) => {
    const body = await c.req.json().catch(() => ({}));
    const parsed = feedbackInquirySchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { ok: false as const, error: { code: "BAD_REQUEST", message: parsed.error.message } },
        400
      );
    }

    const id = crypto.randomUUID();
    await db.insert(feedbackInquiries).values({
      id,
      type: parsed.data.type,
      message: parsed.data.message,
      createdAt: new Date(),
    });

    return c.json({ ok: true as const, data: { id } }, 201);
  });
