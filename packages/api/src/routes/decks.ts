import crypto from "node:crypto";
import { Hono } from "hono";
import { customDecks, db, desc, eq } from "@repo/db";
import { saveDeckSchema } from "@repo/shared";
import { auth } from "../auth";

export const deckRoutes = new Hono()
  .get("/", async (c) => {
    const list = await db.select().from(customDecks).orderBy(desc(customDecks.updatedAt)).limit(30);
    return c.json({
      ok: true as const,
      data: list.map((d) => ({
        id: d.id,
        title: d.title,
        shareSlug: d.shareSlug,
        questions: JSON.parse(d.questionsJson),
        updatedAt: d.updatedAt,
      })),
    });
  })
  .post("/", async (c) => {
    const body = await c.req.json().catch(() => ({}));
    const parsed = saveDeckSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { ok: false as const, error: { code: "BAD_REQUEST", message: parsed.error.message } },
        400
      );
    }

    let ownerUserId: string | null = null;
    try {
      const session = await auth.api.getSession({ headers: c.req.raw.headers });
      ownerUserId = session?.user.id ?? null;
    } catch {
      ownerUserId = null;
    }

    const now = new Date();
    const id = parsed.data.id ?? crypto.randomUUID();
    const [existing] = await db.select().from(customDecks).where(eq(customDecks.id, id)).limit(1);

    if (existing) {
      await db
        .update(customDecks)
        .set({
          title: parsed.data.title,
          questionsJson: JSON.stringify(parsed.data.questions),
          updatedAt: now,
        })
        .where(eq(customDecks.id, id));
      return c.json({
        ok: true as const,
        data: { id, title: parsed.data.title, shareSlug: existing.shareSlug },
      });
    }

    const shareSlug = crypto.randomBytes(4).toString("hex");
    await db.insert(customDecks).values({
      id,
      ownerUserId,
      title: parsed.data.title,
      shareSlug,
      questionsJson: JSON.stringify(parsed.data.questions),
      createdAt: now,
      updatedAt: now,
    });

    return c.json({ ok: true as const, data: { id, title: parsed.data.title, shareSlug } }, 201);
  });
