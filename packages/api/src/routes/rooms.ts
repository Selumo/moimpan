import crypto from "node:crypto";
import { Hono } from "hono";
import { and, asc, db, desc, eq, reviews, roomParticipants, rooms, roomTeams } from "@repo/db";
import {
  buzzActionSchema,
  createRoomSchema,
  createTeamSchema,
  joinRoomSchema,
  submitReviewSchema,
  updateRoomSchema,
  updateTeamSchema,
} from "@repo/shared";
import { auth } from "../auth";

function generateRoomCode(): string {
  return String(Math.floor(10000 + Math.random() * 90000));
}

function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function getOptionalSessionUserId(headers: Headers): Promise<string | null> {
  try {
    const result = await auth.api.getSession({ headers });
    return result?.user.id ?? null;
  } catch {
    return null;
  }
}

async function buildRoomSnapshot(room: typeof rooms.$inferSelect) {
  const [teams, participants, roomReviews] = await Promise.all([
    db
      .select()
      .from(roomTeams)
      .where(eq(roomTeams.roomId, room.id))
      .orderBy(asc(roomTeams.createdAt)),
    db
      .select()
      .from(roomParticipants)
      .where(eq(roomParticipants.roomId, room.id))
      .orderBy(asc(roomParticipants.createdAt)),
    db.select().from(reviews).where(eq(reviews.roomId, room.id)).orderBy(desc(reviews.createdAt)),
  ]);

  const mcRatings = roomReviews.map((r) => r.mcRating).filter((v): v is number => v != null);
  const serviceRatings = roomReviews
    .map((r) => r.serviceRating)
    .filter((v): v is number => v != null);

  const avg = (nums: number[]) =>
    nums.length === 0
      ? null
      : Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10;

  return {
    id: room.id,
    code: room.code,
    title: room.title,
    mode: room.mode as "team" | "solo",
    status: room.status as "lobby" | "hub" | "stage" | "podium" | "closed",
    multiplier: (room.multiplier === 2 || room.multiplier === 3 ? room.multiplier : 1) as 1 | 2 | 3,
    cueSheet: safeJsonParse<string[]>(room.cueSheetJson, []),
    activeGameId: room.activeGameId,
    activeGameState: safeJsonParse<Record<string, unknown>>(room.activeGameStateJson, {}),
    teams: teams.map((t) => ({
      id: t.id,
      name: t.name,
      score: t.score,
      isBot: t.isBot,
      members: participants.filter((p) => p.teamId === t.id).length + (t.isBot ? 4 : 0),
    })),
    participants: participants.map((p) => ({
      id: p.id,
      teamId: p.teamId,
      nickname: p.nickname,
    })),
    reviewSummary: {
      count: roomReviews.length,
      mcAverage: avg(mcRatings),
      serviceAverage: avg(serviceRatings),
      recentComments: roomReviews
        .map((r) => r.comment)
        .filter((c): c is string => Boolean(c && c.trim().length > 0))
        .slice(0, 5),
    },
  };
}

const FUN_TEAM_NAMES = [
  "불꽃호랑이",
  "치킨무한",
  "월급루팡",
  "퇴근요정",
  "MT에이스",
  "막차사수",
  "열정만수르",
  "분위기메이커",
];

export const roomRoutes = new Hono()
  /** 내 행사(방) 리스트 조회 (로그인 필수) */
  .get("/", async (c) => {
    const hostUserId = await getOptionalSessionUserId(c.req.raw.headers);
    if (!hostUserId) {
      return c.json(
        {
          ok: false as const,
          error: { code: "UNAUTHORIZED", message: "구글 로그인 후 내 행사 목록을 볼 수 있습니다." },
        },
        401
      );
    }

    const myRooms = await db
      .select()
      .from(rooms)
      .where(eq(rooms.hostUserId, hostUserId))
      .orderBy(desc(rooms.createdAt))
      .limit(50);

    const summaries = await Promise.all(
      myRooms.map(async (room) => {
        const [teams, participants] = await Promise.all([
          db.select().from(roomTeams).where(eq(roomTeams.roomId, room.id)),
          db.select().from(roomParticipants).where(eq(roomParticipants.roomId, room.id)),
        ]);
        return {
          id: room.id,
          code: room.code,
          title: room.title,
          mode: room.mode as "team" | "solo",
          status: room.status as "lobby" | "hub" | "stage" | "podium" | "closed",
          cueSheet: safeJsonParse<string[]>(room.cueSheetJson, []),
          teamCount: teams.length,
          participantCount: participants.length,
          createdAt: room.createdAt,
        };
      })
    );

    return c.json({ ok: true as const, data: summaries });
  })

  /** 방 생성 (Google 로그인 필수, 기본 4개 팀 자동 생성) */
  .post("/", async (c) => {
    const hostUserId = await getOptionalSessionUserId(c.req.raw.headers);
    if (!hostUserId) {
      return c.json(
        {
          ok: false as const,
          error: { code: "UNAUTHORIZED", message: "구글 로그인 후 방을 만들 수 있습니다." },
        },
        401
      );
    }

    const body = await c.req.json().catch(() => ({}));
    const parsed = createRoomSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { ok: false as const, error: { code: "BAD_REQUEST", message: parsed.error.message } },
        400
      );
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const roomId = crypto.randomUUID();
    const code = generateRoomCode();

    await db.insert(rooms).values({
      id: roomId,
      code,
      hostUserId,
      title: parsed.data.title,
      mode: parsed.data.mode,
      status: "lobby",
      multiplier: 1,
      cueSheetJson: JSON.stringify(["chosung-quiz", "first-buzzer", "telepathy", "liar-game"]),
      activeGameId: parsed.data.initialGameId ?? "first-buzzer",
      activeGameStateJson: JSON.stringify({ buzzers: [], round: 1, totalRounds: 5 }),
      createdAt: now,
      expiresAt,
    });

    const defaultTeams = ["1팀", "2팀", "3팀", "4팀"];
    await db.insert(roomTeams).values(
      defaultTeams.map((name, idx) => ({
        id: crypto.randomUUID(),
        roomId,
        name,
        score: 0,
        isBot: false,
        createdAt: new Date(now.getTime() + idx),
      }))
    );

    const [created] = await db.select().from(rooms).where(eq(rooms.id, roomId)).limit(1);
    if (!created) {
      return c.json(
        { ok: false as const, error: { code: "NOT_FOUND", message: "Room creation failed" } },
        500
      );
    }

    return c.json({ ok: true as const, data: await buildRoomSnapshot(created) }, 201);
  })

  /** 방 코드로 상태 조회 (MC & 참여자 실시간 동기화) */
  .get("/:code", async (c) => {
    const code = c.req.param("code");
    const [room] = await db.select().from(rooms).where(eq(rooms.code, code)).limit(1);
    if (!room) {
      return c.json(
        {
          ok: false as const,
          error: { code: "NOT_FOUND", message: "유효하지 않거나 종료된 방 코드입니다." },
        },
        404
      );
    }
    return c.json({ ok: true as const, data: await buildRoomSnapshot(room) });
  })

  /** 방 설정/상태 업데이트 */
  .patch("/:code", async (c) => {
    const code = c.req.param("code");
    const [room] = await db.select().from(rooms).where(eq(rooms.code, code)).limit(1);
    if (!room) {
      return c.json(
        { ok: false as const, error: { code: "NOT_FOUND", message: "방을 찾을 수 없습니다." } },
        404
      );
    }

    const body = await c.req.json().catch(() => ({}));
    const parsed = updateRoomSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { ok: false as const, error: { code: "BAD_REQUEST", message: parsed.error.message } },
        400
      );
    }

    const patch: Partial<typeof rooms.$inferInsert> = {};
    if (parsed.data.title !== undefined) patch.title = parsed.data.title;
    if (parsed.data.mode !== undefined) patch.mode = parsed.data.mode;
    if (parsed.data.status !== undefined) patch.status = parsed.data.status;
    if (parsed.data.multiplier !== undefined) patch.multiplier = parsed.data.multiplier;
    if (parsed.data.cueSheet !== undefined)
      patch.cueSheetJson = JSON.stringify(parsed.data.cueSheet);
    if (parsed.data.activeGameId !== undefined) patch.activeGameId = parsed.data.activeGameId;
    if (parsed.data.activeGameState !== undefined) {
      patch.activeGameStateJson = JSON.stringify(parsed.data.activeGameState);
    }

    if (Object.keys(patch).length > 0) {
      await db.update(rooms).set(patch).where(eq(rooms.id, room.id));
    }

    const [updated] = await db.select().from(rooms).where(eq(rooms.id, room.id)).limit(1);
    return c.json({ ok: true as const, data: await buildRoomSnapshot(updated ?? room) });
  })

  /** 참여자 3초 비로그인 입장 */
  .post("/:code/join", async (c) => {
    const code = c.req.param("code");
    const [room] = await db.select().from(rooms).where(eq(rooms.code, code)).limit(1);
    if (!room) {
      return c.json(
        {
          ok: false as const,
          error: { code: "NOT_FOUND", message: "유효하지 않거나 종료된 방 코드입니다." },
        },
        404
      );
    }

    const body = await c.req.json().catch(() => ({}));
    const parsed = joinRoomSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { ok: false as const, error: { code: "BAD_REQUEST", message: parsed.error.message } },
        400
      );
    }

    const sessionToken = parsed.data.sessionToken || crypto.randomUUID();
    const teams = await db
      .select()
      .from(roomTeams)
      .where(eq(roomTeams.roomId, room.id))
      .orderBy(asc(roomTeams.createdAt));

    const targetTeamId =
      parsed.data.teamId && teams.some((t) => t.id === parsed.data.teamId)
        ? parsed.data.teamId
        : (teams[0]?.id ?? null);

    const [existing] = await db
      .select()
      .from(roomParticipants)
      .where(
        and(eq(roomParticipants.roomId, room.id), eq(roomParticipants.sessionToken, sessionToken))
      )
      .limit(1);

    if (existing) {
      await db
        .update(roomParticipants)
        .set({ nickname: parsed.data.nickname, teamId: targetTeamId })
        .where(eq(roomParticipants.id, existing.id));
    } else {
      await db.insert(roomParticipants).values({
        id: crypto.randomUUID(),
        roomId: room.id,
        teamId: targetTeamId,
        nickname: parsed.data.nickname,
        sessionToken,
        createdAt: new Date(),
      });
    }

    return c.json({
      ok: true as const,
      data: {
        sessionToken,
        nickname: parsed.data.nickname,
        teamId: targetTeamId,
        room: await buildRoomSnapshot(room),
      },
    });
  })

  /** 팀 추가 (커스텀 팀 또는 리허설 로봇 팀) */
  .post("/:code/teams", async (c) => {
    const code = c.req.param("code");
    const [room] = await db.select().from(rooms).where(eq(rooms.code, code)).limit(1);
    if (!room) {
      return c.json(
        { ok: false as const, error: { code: "NOT_FOUND", message: "방을 찾을 수 없습니다." } },
        404
      );
    }

    const body = await c.req.json().catch(() => ({}));
    const parsed = createTeamSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { ok: false as const, error: { code: "BAD_REQUEST", message: parsed.error.message } },
        400
      );
    }

    await db.insert(roomTeams).values({
      id: crypto.randomUUID(),
      roomId: room.id,
      name: parsed.data.name,
      score: parsed.data.isBot ? 150 : 0,
      isBot: parsed.data.isBot,
      createdAt: new Date(),
    });

    return c.json({ ok: true as const, data: await buildRoomSnapshot(room) }, 201);
  })

  /** 재밌는 팀명 일괄 랜덤 적용 */
  .post("/:code/teams/randomize-names", async (c) => {
    const code = c.req.param("code");
    const [room] = await db.select().from(rooms).where(eq(rooms.code, code)).limit(1);
    if (!room) {
      return c.json(
        { ok: false as const, error: { code: "NOT_FOUND", message: "방을 찾을 수 없습니다." } },
        404
      );
    }

    const teams = await db
      .select()
      .from(roomTeams)
      .where(eq(roomTeams.roomId, room.id))
      .orderBy(asc(roomTeams.createdAt));

    for (let i = 0; i < teams.length; i++) {
      const team = teams[i];
      if (!team) continue;
      const fun = FUN_TEAM_NAMES[i % FUN_TEAM_NAMES.length] ?? "에이스";
      await db
        .update(roomTeams)
        .set({ name: `${i + 1}팀 ${fun}` })
        .where(eq(roomTeams.id, team.id));
    }

    return c.json({ ok: true as const, data: await buildRoomSnapshot(room) });
  })

  /** 팀명 수정 또는 점수 보정 */
  .patch("/:code/teams/:teamId", async (c) => {
    const code = c.req.param("code");
    const teamId = c.req.param("teamId");
    const [room] = await db.select().from(rooms).where(eq(rooms.code, code)).limit(1);
    if (!room) {
      return c.json(
        { ok: false as const, error: { code: "NOT_FOUND", message: "방을 찾을 수 없습니다." } },
        404
      );
    }

    const [team] = await db
      .select()
      .from(roomTeams)
      .where(and(eq(roomTeams.id, teamId), eq(roomTeams.roomId, room.id)))
      .limit(1);
    if (!team) {
      return c.json(
        { ok: false as const, error: { code: "NOT_FOUND", message: "팀을 찾을 수 없습니다." } },
        404
      );
    }

    const body = await c.req.json().catch(() => ({}));
    const parsed = updateTeamSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { ok: false as const, error: { code: "BAD_REQUEST", message: parsed.error.message } },
        400
      );
    }

    const nextScore =
      parsed.data.score !== undefined
        ? parsed.data.score
        : parsed.data.scoreDelta !== undefined
          ? Math.max(0, team.score + parsed.data.scoreDelta * room.multiplier)
          : team.score;

    await db
      .update(roomTeams)
      .set({
        name: parsed.data.name ?? team.name,
        score: nextScore,
      })
      .where(eq(roomTeams.id, team.id));

    return c.json({ ok: true as const, data: await buildRoomSnapshot(room) });
  })

  /** 팀 삭제 */
  .delete("/:code/teams/:teamId", async (c) => {
    const code = c.req.param("code");
    const teamId = c.req.param("teamId");
    const [room] = await db.select().from(rooms).where(eq(rooms.code, code)).limit(1);
    if (!room) {
      return c.json(
        { ok: false as const, error: { code: "NOT_FOUND", message: "방을 찾을 수 없습니다." } },
        404
      );
    }

    await db.delete(roomTeams).where(and(eq(roomTeams.id, teamId), eq(roomTeams.roomId, room.id)));

    return c.json({ ok: true as const, data: await buildRoomSnapshot(room) });
  })

  /** 선착순 버저 누르기 (서버 타임스탬프 판정) */
  .post("/:code/buzz", async (c) => {
    const code = c.req.param("code");
    const [room] = await db.select().from(rooms).where(eq(rooms.code, code)).limit(1);
    if (!room) {
      return c.json(
        { ok: false as const, error: { code: "NOT_FOUND", message: "방을 찾을 수 없습니다." } },
        404
      );
    }

    const body = await c.req.json().catch(() => ({}));
    const parsed = buzzActionSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { ok: false as const, error: { code: "BAD_REQUEST", message: parsed.error.message } },
        400
      );
    }

    const [participant] = await db
      .select()
      .from(roomParticipants)
      .where(
        and(
          eq(roomParticipants.roomId, room.id),
          eq(roomParticipants.sessionToken, parsed.data.sessionToken)
        )
      )
      .limit(1);

    if (!participant) {
      return c.json(
        { ok: false as const, error: { code: "FORBIDDEN", message: "먼저 방에 입장해 주세요." } },
        403
      );
    }

    const teams = await db.select().from(roomTeams).where(eq(roomTeams.roomId, room.id));
    const team = teams.find((t) => t.id === participant.teamId);

    const state = safeJsonParse<{
      buzzers?: Array<{
        participantId: string;
        nickname: string;
        teamId: string | null;
        teamName: string;
        timestamp: number;
      }>;
      round?: number;
      totalRounds?: number;
    }>(room.activeGameStateJson, {});

    const buzzers = state.buzzers ?? [];
    if (!buzzers.some((b) => b.participantId === participant.id)) {
      buzzers.push({
        participantId: participant.id,
        nickname: participant.nickname,
        teamId: participant.teamId,
        teamName: team?.name ?? "개인",
        timestamp: Date.now(),
      });
      await db
        .update(rooms)
        .set({ activeGameStateJson: JSON.stringify({ ...state, buzzers }) })
        .where(eq(rooms.id, room.id));
    }

    const rank = buzzers.findIndex((b) => b.participantId === participant.id) + 1;
    const [updated] = await db.select().from(rooms).where(eq(rooms.id, room.id)).limit(1);
    return c.json({
      ok: true as const,
      data: { rank, room: await buildRoomSnapshot(updated ?? room) },
    });
  })

  /** 듀얼 평점(MC 진행자 + 모임판 서비스) 저장 */
  .post("/:code/reviews", async (c) => {
    const code = c.req.param("code");
    const [room] = await db.select().from(rooms).where(eq(rooms.code, code)).limit(1);
    if (!room) {
      return c.json(
        { ok: false as const, error: { code: "NOT_FOUND", message: "방을 찾을 수 없습니다." } },
        404
      );
    }

    const body = await c.req.json().catch(() => ({}));
    const parsed = submitReviewSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { ok: false as const, error: { code: "BAD_REQUEST", message: parsed.error.message } },
        400
      );
    }

    const [existing] = await db
      .select()
      .from(reviews)
      .where(
        and(eq(reviews.roomId, room.id), eq(reviews.participantToken, parsed.data.participantToken))
      )
      .limit(1);

    if (existing) {
      await db
        .update(reviews)
        .set({
          mcRating: parsed.data.mcRating ?? existing.mcRating,
          serviceRating: parsed.data.serviceRating ?? existing.serviceRating,
          comment: parsed.data.comment ?? existing.comment,
        })
        .where(eq(reviews.id, existing.id));
    } else {
      await db.insert(reviews).values({
        id: crypto.randomUUID(),
        roomId: room.id,
        hostUserId: room.hostUserId,
        participantToken: parsed.data.participantToken,
        mcRating: parsed.data.mcRating ?? null,
        serviceRating: parsed.data.serviceRating ?? null,
        comment: parsed.data.comment ?? null,
        occasionTag: parsed.data.occasionTag ?? null,
        createdAt: new Date(),
      });
    }

    return c.json({ ok: true as const, data: await buildRoomSnapshot(room) }, 201);
  })

  /** 행사(방) 삭제 (본인 소유 확인) */
  .delete("/:code", async (c) => {
    const hostUserId = await getOptionalSessionUserId(c.req.raw.headers);
    if (!hostUserId) {
      return c.json(
        { ok: false as const, error: { code: "UNAUTHORIZED", message: "로그인이 필요합니다." } },
        401
      );
    }

    const code = c.req.param("code");
    const [room] = await db.select().from(rooms).where(eq(rooms.code, code)).limit(1);
    if (!room) {
      return c.json(
        { ok: false as const, error: { code: "NOT_FOUND", message: "방을 찾을 수 없습니다." } },
        404
      );
    }
    if (room.hostUserId && room.hostUserId !== hostUserId) {
      return c.json(
        { ok: false as const, error: { code: "FORBIDDEN", message: "삭제 권한이 없습니다." } },
        403
      );
    }

    await db.delete(reviews).where(eq(reviews.roomId, room.id));
    await db.delete(roomParticipants).where(eq(roomParticipants.roomId, room.id));
    await db.delete(roomTeams).where(eq(roomTeams.roomId, room.id));
    await db.delete(rooms).where(eq(rooms.id, room.id));

    return c.json({ ok: true as const, data: { deletedCode: code } });
  })

  /** 참가자 원클릭 랜덤 팀 균등 배정 */
  .post("/:code/shuffle-teams", async (c) => {
    const code = c.req.param("code");
    const [room] = await db.select().from(rooms).where(eq(rooms.code, code)).limit(1);
    if (!room) {
      return c.json(
        { ok: false as const, error: { code: "NOT_FOUND", message: "방을 찾을 수 없습니다." } },
        404
      );
    }

    const [teams, participants] = await Promise.all([
      db
        .select()
        .from(roomTeams)
        .where(eq(roomTeams.roomId, room.id))
        .orderBy(asc(roomTeams.createdAt)),
      db.select().from(roomParticipants).where(eq(roomParticipants.roomId, room.id)),
    ]);

    if (teams.length > 0 && participants.length > 0) {
      const shuffled = [...participants];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = shuffled[i]!;
        shuffled[i] = shuffled[j]!;
        shuffled[j] = tmp;
      }
      await Promise.all(
        shuffled.map((p, idx) => {
          const targetTeam = teams[idx % teams.length]!;
          return db
            .update(roomParticipants)
            .set({ teamId: targetTeam.id })
            .where(eq(roomParticipants.id, p.id));
        })
      );
    }

    return c.json({ ok: true as const, data: await buildRoomSnapshot(room) });
  });
