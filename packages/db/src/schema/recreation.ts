import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const rooms = sqliteTable("rooms", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  hostUserId: text("host_user_id"),
  title: text("title").notNull().default("우리 모임 레크레이션"),
  mode: text("mode").notNull().default("team"), // "team" | "solo"
  status: text("status").notNull().default("lobby"), // "lobby" | "hub" | "stage" | "podium" | "closed"
  multiplier: integer("multiplier").notNull().default(1),
  cueSheetJson: text("cue_sheet_json").notNull().default("[]"),
  activeGameId: text("active_game_id"),
  activeGameStateJson: text("active_game_state_json").notNull().default("{}"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
});

export const roomTeams = sqliteTable("room_teams", {
  id: text("id").primaryKey(),
  roomId: text("room_id")
    .notNull()
    .references(() => rooms.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  score: integer("score").notNull().default(0),
  isBot: integer("is_bot", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const roomParticipants = sqliteTable("room_participants", {
  id: text("id").primaryKey(),
  roomId: text("room_id")
    .notNull()
    .references(() => rooms.id, { onDelete: "cascade" }),
  teamId: text("team_id").references(() => roomTeams.id, { onDelete: "set null" }),
  nickname: text("nickname").notNull(),
  sessionToken: text("session_token").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const customDecks = sqliteTable("custom_decks", {
  id: text("id").primaryKey(),
  ownerUserId: text("owner_user_id"),
  title: text("title").notNull(),
  shareSlug: text("share_slug").notNull().unique(),
  questionsJson: text("questions_json").notNull().default("[]"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const reviews = sqliteTable("reviews", {
  id: text("id").primaryKey(),
  roomId: text("room_id")
    .notNull()
    .references(() => rooms.id, { onDelete: "cascade" }),
  hostUserId: text("host_user_id"),
  participantToken: text("participant_token").notNull(),
  mcRating: integer("mc_rating"),
  serviceRating: integer("service_rating"),
  comment: text("comment"),
  occasionTag: text("occasion_tag"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const feedbackInquiries = sqliteTable("feedback_inquiries", {
  id: text("id").primaryKey(),
  type: text("type").notNull(), // "game" | "improve" | "bug"
  message: text("message").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});
