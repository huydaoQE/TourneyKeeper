import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, json, boolean, pgEnum, index, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const categoryEnum = pgEnum('category', ['SPORT', 'ESPORT']);
export const tournamentStatusEnum = pgEnum('tournament_status', ['DRAFT', 'OPEN_REGISTRATION', 'SEEDING', 'LIVE', 'COMPLETED', 'ARCHIVED']);
export const divisionTypeEnum = pgEnum('division_type', ['GROUP', 'PLAYOFF', 'SWISS']);
export const visibilityEnum = pgEnum('visibility', ['PUBLIC', 'UNLISTED']);
export const registrationModeEnum = pgEnum('registration_mode', ['OPEN', 'INVITE_CODE']);
export const matchStatusEnum = pgEnum('match_status', ['PENDING', 'SCHEDULED', 'LIVE', 'REPORTED', 'VERIFIED', 'FINAL', 'FORFEIT']);

// Tables

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for email/password authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  password: text("password").notNull(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: text("role").default("organizer").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const disciplines = pgTable("disciplines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: categoryEnum("category").notNull(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const tournaments = pgTable("tournaments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  slogan: text("slogan"),
  description: text("description"),
  imageUrl: text("image_url"),
  logoUrl: text("logo_url"),
  bannerUrl: text("banner_url"),
  primaryColor: text("primary_color"),
  customCss: text("custom_css"),
  visibility: visibilityEnum("visibility").default("PUBLIC").notNull(),
  registrationMode: registrationModeEnum("registration_mode").default("OPEN").notNull(),
  expectedParticipants: integer("expected_participants"),
  timezone: text("timezone").default("UTC").notNull(),
  location: text("location"),
  startsAt: timestamp("starts_at"),
  regStart: timestamp("reg_start"),
  regEnd: timestamp("reg_end"),
  status: tournamentStatusEnum("status").default("DRAFT").notNull(),
  formatType: divisionTypeEnum("format_type").notNull(),
  settingsJson: json("settings_json").default({}).notNull(),
  disciplineId: varchar("discipline_id").notNull(),
  organizerId: varchar("organizer_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const divisions = pgTable("divisions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tournamentId: varchar("tournament_id").notNull(),
  name: text("name").notNull(),
  type: divisionTypeEnum("type").notNull(),
  order: integer("order").notNull(),
  groupsJson: json("groups_json"),
});

export const teams = pgTable("teams", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  tag: text("tag"),
  logoUrl: text("logo_url"),
  contactId: varchar("contact_id"),
  type: text("type").default("team").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const participants = pgTable("participants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tournamentId: varchar("tournament_id").notNull(),
  teamId: varchar("team_id").notNull(),
  seed: integer("seed"),
  approvedAt: timestamp("approved_at"),
  divisionId: varchar("division_id"),
});

export const matches = pgTable("matches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tournamentId: varchar("tournament_id").notNull(),
  divisionId: varchar("division_id").notNull(),
  round: integer("round").notNull(),
  bestOf: integer("best_of").default(1).notNull(),
  scheduledAt: timestamp("scheduled_at"),
  venue: text("venue"),
  homeParticipantId: varchar("home_participant_id"),
  awayParticipantId: varchar("away_participant_id"),
  status: matchStatusEnum("status").default("PENDING").notNull(),
  resultJson: json("result_json"),
});

export const scoreEvents = pgTable("score_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").notNull(),
  participantId: varchar("participant_id"),
  player: text("player"),
  minute: integer("minute"),
  kind: text("kind").notNull(),
  payloadJson: json("payload_json"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sponsors = pgTable("sponsors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tournamentId: varchar("tournament_id").notNull(),
  tier: text("tier").notNull(),
  name: text("name").notNull(),
  logoUrl: text("logo_url"),
  link: text("link"),
});

export const landingPages = pgTable("landing_pages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tournamentId: varchar("tournament_id").notNull().unique(),
  contentJson: json("content_json").notNull(),
  status: text("status").default("draft").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const invites = pgTable("invites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tournamentId: varchar("tournament_id").notNull(),
  code: text("code").notNull().unique(),
  expiresAt: timestamp("expires_at"),
  usageLimit: integer("usage_limit"),
  usedCount: integer("used_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const loginUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const registerUserSchema = insertUserSchema.extend({
  password: z.string().min(6),
}).omit({
  role: true,
});

export const upsertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

export const insertDisciplineSchema = createInsertSchema(disciplines).omit({
  id: true,
  createdAt: true,
});

export const insertTournamentSchema = createInsertSchema(tournaments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTeamSchema = createInsertSchema(teams).omit({
  id: true,
  createdAt: true,
});

export const insertParticipantSchema = createInsertSchema(participants).omit({
  id: true,
}).extend({
  approvedAt: z.union([z.date(), z.string().datetime(), z.null()]).transform((val) => {
    if (val === null) return null;
    if (typeof val === 'string') return new Date(val);
    return val;
  }).optional(),
});

export const insertMatchSchema = createInsertSchema(matches).omit({
  id: true,
});

export const insertScoreEventSchema = createInsertSchema(scoreEvents).omit({
  id: true,
  createdAt: true,
});

export const insertSponsorSchema = createInsertSchema(sponsors).omit({
  id: true,
});

export const insertLandingPageSchema = createInsertSchema(landingPages).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertInviteSchema = createInsertSchema(invites).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = z.infer<typeof upsertUserSchema>;

export type Discipline = typeof disciplines.$inferSelect;
export type InsertDiscipline = z.infer<typeof insertDisciplineSchema>;

export type Tournament = typeof tournaments.$inferSelect;
export type InsertTournament = z.infer<typeof insertTournamentSchema>;

export type Division = typeof divisions.$inferSelect;
export type InsertDivision = z.infer<typeof insertDivisionSchema>;

export type Team = typeof teams.$inferSelect;
export type InsertTeam = z.infer<typeof insertTeamSchema>;

export type Participant = typeof participants.$inferSelect;
export type InsertParticipant = z.infer<typeof insertParticipantSchema>;

export type Match = typeof matches.$inferSelect;
export type InsertMatch = z.infer<typeof insertMatchSchema>;

export type ScoreEvent = typeof scoreEvents.$inferSelect;
export type InsertScoreEvent = z.infer<typeof insertScoreEventSchema>;

export type Sponsor = typeof sponsors.$inferSelect;
export type InsertSponsor = z.infer<typeof insertSponsorSchema>;

export type LandingPage = typeof landingPages.$inferSelect;
export type InsertLandingPage = z.infer<typeof insertLandingPageSchema>;

export type Invite = typeof invites.$inferSelect;
export type InsertInvite = z.infer<typeof insertInviteSchema>;

export const insertDivisionSchema = createInsertSchema(divisions).omit({
  id: true,
});
