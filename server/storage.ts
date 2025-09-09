import { 
  type User, type InsertUser, type UpsertUser,
  type Discipline, type InsertDiscipline,
  type Tournament, type InsertTournament,
  type Team, type InsertTeam,
  type Participant, type InsertParticipant,
  type Match, type InsertMatch,
  type ScoreEvent, type InsertScoreEvent,
  type Sponsor, type InsertSponsor,
  type LandingPage, type InsertLandingPage,
  type Invite, type InsertInvite,
  type Division, type InsertDivision,
  users, disciplines, tournaments, teams, participants, divisions, matches, scoreEvents, sponsors, landingPages, invites
} from "@shared/schema";
import { randomUUID } from "crypto";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, and } from "drizzle-orm";

// Initialize database connection
const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle(sql);

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Disciplines
  getDisciplines(): Promise<Discipline[]>;
  getDiscipline(id: string): Promise<Discipline | undefined>;
  createDiscipline(discipline: InsertDiscipline): Promise<Discipline>;

  // Tournaments
  getTournaments(filters?: { status?: string; disciplineId?: string }): Promise<Tournament[]>;
  getTournament(id: string): Promise<Tournament | undefined>;
  createTournament(tournament: InsertTournament): Promise<Tournament>;
  updateTournament(id: string, tournament: Partial<InsertTournament>): Promise<Tournament | undefined>;

  // Teams
  getTeams(): Promise<Team[]>;
  getTeam(id: string): Promise<Team | undefined>;
  createTeam(team: InsertTeam): Promise<Team>;

  // Participants
  getParticipants(tournamentId: string): Promise<Participant[]>;
  createParticipant(participant: InsertParticipant): Promise<Participant>;
  updateParticipant(id: string, participant: Partial<InsertParticipant>): Promise<Participant | undefined>;

  // Divisions
  getDivisions(tournamentId: string): Promise<Division[]>;
  createDivision(division: InsertDivision): Promise<Division>;

  // Matches
  getMatches(tournamentId: string): Promise<Match[]>;
  getMatch(id: string): Promise<Match | undefined>;
  createMatch(match: InsertMatch): Promise<Match>;
  updateMatch(id: string, match: Partial<InsertMatch>): Promise<Match | undefined>;

  // Score Events
  getScoreEvents(matchId: string): Promise<ScoreEvent[]>;
  createScoreEvent(event: InsertScoreEvent): Promise<ScoreEvent>;

  // Sponsors
  getSponsors(tournamentId: string): Promise<Sponsor[]>;
  createSponsor(sponsor: InsertSponsor): Promise<Sponsor>;

  // Landing Pages
  getLandingPage(tournamentId: string): Promise<LandingPage | undefined>;
  createLandingPage(landingPage: InsertLandingPage): Promise<LandingPage>;
  updateLandingPage(tournamentId: string, landingPage: Partial<InsertLandingPage>): Promise<LandingPage | undefined>;

  // Invites
  getInvites(tournamentId: string): Promise<Invite[]>;
  createInvite(invite: InsertInvite): Promise<Invite>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private disciplines: Map<string, Discipline> = new Map();
  private tournaments: Map<string, Tournament> = new Map();
  private teams: Map<string, Team> = new Map();
  private participants: Map<string, Participant> = new Map();
  private divisions: Map<string, Division> = new Map();
  private matches: Map<string, Match> = new Map();
  private scoreEvents: Map<string, ScoreEvent> = new Map();
  private sponsors: Map<string, Sponsor> = new Map();
  private landingPages: Map<string, LandingPage> = new Map();
  private invites: Map<string, Invite> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Create sample disciplines
    const disciplines = [
      // Sports
      { id: "disc_football", category: "SPORT" as const, name: "Football", createdAt: new Date() },
      { id: "disc_basketball", category: "SPORT" as const, name: "Basketball", createdAt: new Date() },
      { id: "disc_volleyball", category: "SPORT" as const, name: "Volleyball", createdAt: new Date() },
      { id: "disc_tennis", category: "SPORT" as const, name: "Tennis", createdAt: new Date() },
      { id: "disc_badminton", category: "SPORT" as const, name: "Badminton", createdAt: new Date() },
      { id: "disc_cricket", category: "SPORT" as const, name: "Cricket", createdAt: new Date() },
      { id: "disc_rugby", category: "SPORT" as const, name: "Rugby", createdAt: new Date() },
      { id: "disc_baseball", category: "SPORT" as const, name: "Baseball", createdAt: new Date() },
      { id: "disc_pickleball", category: "SPORT" as const, name: "Pickleball", createdAt: new Date() },
      { id: "disc_golf", category: "SPORT" as const, name: "Golf", createdAt: new Date() },
      // Esports
      { id: "disc_dota", category: "ESPORT" as const, name: "Dota 2", createdAt: new Date() },
      { id: "disc_lol", category: "ESPORT" as const, name: "League of Legends", createdAt: new Date() },
      { id: "disc_csgo", category: "ESPORT" as const, name: "Counter-Strike 2", createdAt: new Date() },
      { id: "disc_valorant", category: "ESPORT" as const, name: "Valorant", createdAt: new Date() },
      { id: "disc_overwatch", category: "ESPORT" as const, name: "Overwatch 2", createdAt: new Date() },
      { id: "disc_fifa", category: "ESPORT" as const, name: "FIFA", createdAt: new Date() },
      { id: "disc_rocket_league", category: "ESPORT" as const, name: "Rocket League", createdAt: new Date() },
      { id: "disc_pubg", category: "ESPORT" as const, name: "PUBG", createdAt: new Date() },
      { id: "disc_fortnite", category: "ESPORT" as const, name: "Fortnite", createdAt: new Date() },
      { id: "disc_apex", category: "ESPORT" as const, name: "Apex Legends", createdAt: new Date() },
    ];

    disciplines.forEach(d => this.disciplines.set(d.id, d));

    // Create sample organizer
    const organizer: User = {
      id: "user_organizer",
      email: "organizer@tournament.com",
      name: "Tournament Organizer",
      role: "organizer",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(organizer.id, organizer);

    // Create sample teams
    const teams = [
      { id: "team_1", name: "Thunder Bolts", tag: "TB", logoUrl: null, contactId: null, type: "team", createdAt: new Date() },
      { id: "team_2", name: "Fire Dragons", tag: "FD", logoUrl: null, contactId: null, type: "team", createdAt: new Date() },
      { id: "team_3", name: "Ice Wolves", tag: "IW", logoUrl: null, contactId: null, type: "team", createdAt: new Date() },
      { id: "team_4", name: "Storm Eagles", tag: "SE", logoUrl: null, contactId: null, type: "team", createdAt: new Date() },
      { id: "team_5", name: "Night Hawks", tag: "NH", logoUrl: null, contactId: null, type: "team", createdAt: new Date() },
      { id: "team_6", name: "Cyber Knights", tag: "CK", logoUrl: null, contactId: null, type: "team", createdAt: new Date() },
      { id: "team_7", name: "Shadow Runners", tag: "SR", logoUrl: null, contactId: null, type: "team", createdAt: new Date() },
      { id: "team_8", name: "Lightning Strikes", tag: "LS", logoUrl: null, contactId: null, type: "team", createdAt: new Date() },
    ];

    teams.forEach(t => this.teams.set(t.id, t));

    // Create sample tournaments
    const tournaments = [
      {
        id: "tournament_1",
        name: "Champions League Qualifiers",
        slogan: "Road to Glory",
        description: "Elite football tournament featuring the best teams",
        visibility: "PUBLIC" as const,
        registrationMode: "OPEN" as const,
        expectedParticipants: 32,
        timezone: "UTC",
        location: "Manchester, UK",
        startsAt: new Date("2024-12-01"),
        regStart: new Date("2024-11-01"),
        regEnd: new Date("2024-11-25"),
        status: "LIVE" as const,
        formatType: "PLAYOFF" as const,
        settingsJson: { bestOf: 1, thirdPlace: true },
        disciplineId: "disc_football",
        organizerId: organizer.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "tournament_2", 
        name: "Dota 2 Spring Cup",
        slogan: "Battle for the Aegis",
        description: "Professional Dota 2 tournament with international teams",
        visibility: "PUBLIC" as const,
        registrationMode: "OPEN" as const,
        expectedParticipants: 16,
        timezone: "UTC",
        location: "Online",
        startsAt: new Date("2024-12-15"),
        regStart: new Date("2024-11-10"),
        regEnd: new Date("2024-12-05"),
        status: "LIVE" as const,
        formatType: "SWISS" as const,
        settingsJson: { rounds: 5, bestOf: 3 },
        disciplineId: "disc_dota",
        organizerId: organizer.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "tournament_3",
        name: "Basketball Summer League", 
        slogan: "Hoop Dreams",
        description: "Summer basketball tournament for all skill levels",
        visibility: "PUBLIC" as const,
        registrationMode: "OPEN" as const,
        expectedParticipants: 64,
        timezone: "UTC",
        location: "Los Angeles, CA",
        startsAt: new Date("2025-01-15"),
        regStart: new Date("2024-12-01"),
        regEnd: new Date("2025-01-10"),
        status: "OPEN_REGISTRATION" as const,
        formatType: "GROUP" as const,
        settingsJson: { groupSize: 4, advanceCount: 2 },
        disciplineId: "disc_basketball",
        organizerId: organizer.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];

    tournaments.forEach(t => this.tournaments.set(t.id, t));

    // Create sample participants
    const participants = [
      { id: "part_1", tournamentId: "tournament_1", teamId: "team_1", seed: 1, approvedAt: new Date(), divisionId: null },
      { id: "part_2", tournamentId: "tournament_1", teamId: "team_2", seed: 2, approvedAt: new Date(), divisionId: null },
      { id: "part_3", tournamentId: "tournament_1", teamId: "team_3", seed: 3, approvedAt: new Date(), divisionId: null },
      { id: "part_4", tournamentId: "tournament_1", teamId: "team_4", seed: 4, approvedAt: new Date(), divisionId: null },
      { id: "part_5", tournamentId: "tournament_2", teamId: "team_5", seed: 1, approvedAt: new Date(), divisionId: null },
      { id: "part_6", tournamentId: "tournament_2", teamId: "team_6", seed: 2, approvedAt: new Date(), divisionId: null },
      { id: "part_7", tournamentId: "tournament_2", teamId: "team_7", seed: 3, approvedAt: new Date(), divisionId: null },
      { id: "part_8", tournamentId: "tournament_2", teamId: "team_8", seed: 4, approvedAt: new Date(), divisionId: null },
    ];

    participants.forEach(p => this.participants.set(p.id, p));
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const user: User = {
      ...insertUser,
      id: randomUUID(),
      role: insertUser.role ?? "visitor",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(user.id, user);
    return user;
  }

  // Discipline methods
  async getDisciplines(): Promise<Discipline[]> {
    return Array.from(this.disciplines.values());
  }

  async getDiscipline(id: string): Promise<Discipline | undefined> {
    return this.disciplines.get(id);
  }

  async createDiscipline(insertDiscipline: InsertDiscipline): Promise<Discipline> {
    const discipline: Discipline = {
      ...insertDiscipline,
      id: randomUUID(),
      createdAt: new Date(),
    };
    this.disciplines.set(discipline.id, discipline);
    return discipline;
  }

  // Tournament methods
  async getTournaments(filters?: { status?: string; disciplineId?: string }): Promise<Tournament[]> {
    let tournaments = Array.from(this.tournaments.values());
    
    if (filters?.status) {
      tournaments = tournaments.filter(t => t.status === filters.status);
    }
    
    if (filters?.disciplineId) {
      tournaments = tournaments.filter(t => t.disciplineId === filters.disciplineId);
    }
    
    return tournaments;
  }

  async getTournament(id: string): Promise<Tournament | undefined> {
    return this.tournaments.get(id);
  }

  async createTournament(insertTournament: InsertTournament): Promise<Tournament> {
    const tournament: Tournament = {
      ...insertTournament,
      id: randomUUID(),
      visibility: insertTournament.visibility ?? "PUBLIC",
      status: insertTournament.status ?? "DRAFT",
      timezone: insertTournament.timezone ?? "UTC",
      registrationMode: insertTournament.registrationMode ?? "OPEN",
      settingsJson: insertTournament.settingsJson ?? {},
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.tournaments.set(tournament.id, tournament);
    return tournament;
  }

  async updateTournament(id: string, updates: Partial<InsertTournament>): Promise<Tournament | undefined> {
    const tournament = this.tournaments.get(id);
    if (!tournament) return undefined;

    const updated: Tournament = {
      ...tournament,
      ...updates,
      updatedAt: new Date(),
    };
    this.tournaments.set(id, updated);
    return updated;
  }

  // Team methods
  async getTeams(): Promise<Team[]> {
    return Array.from(this.teams.values());
  }

  async getTeam(id: string): Promise<Team | undefined> {
    return this.teams.get(id);
  }

  async createTeam(insertTeam: InsertTeam): Promise<Team> {
    const team: Team = {
      ...insertTeam,
      id: randomUUID(),
      type: insertTeam.type ?? "team",
      createdAt: new Date(),
    };
    this.teams.set(team.id, team);
    return team;
  }

  // Participant methods
  async getParticipants(tournamentId: string): Promise<Participant[]> {
    return Array.from(this.participants.values()).filter(p => p.tournamentId === tournamentId);
  }

  async createParticipant(insertParticipant: InsertParticipant): Promise<Participant> {
    const participant: Participant = {
      ...insertParticipant,
      id: randomUUID(),
    };
    this.participants.set(participant.id, participant);
    return participant;
  }

  async updateParticipant(id: string, updates: Partial<InsertParticipant>): Promise<Participant | undefined> {
    const participant = this.participants.get(id);
    if (!participant) return undefined;

    const updated: Participant = {
      ...participant,
      ...updates,
    };
    this.participants.set(id, updated);
    return updated;
  }

  // Division methods
  async getDivisions(tournamentId: string): Promise<Division[]> {
    return Array.from(this.divisions.values()).filter(d => d.tournamentId === tournamentId);
  }

  async createDivision(insertDivision: InsertDivision): Promise<Division> {
    const division: Division = {
      ...insertDivision,
      id: randomUUID(),
    };
    this.divisions.set(division.id, division);
    return division;
  }

  // Match methods
  async getMatches(tournamentId: string): Promise<Match[]> {
    return Array.from(this.matches.values()).filter(m => m.tournamentId === tournamentId);
  }

  async getMatch(id: string): Promise<Match | undefined> {
    return this.matches.get(id);
  }

  async createMatch(insertMatch: InsertMatch): Promise<Match> {
    const match: Match = {
      ...insertMatch,
      id: randomUUID(),
    };
    this.matches.set(match.id, match);
    return match;
  }

  async updateMatch(id: string, updates: Partial<InsertMatch>): Promise<Match | undefined> {
    const match = this.matches.get(id);
    if (!match) return undefined;

    const updated: Match = {
      ...match,
      ...updates,
    };
    this.matches.set(id, updated);
    return updated;
  }

  // Score Event methods
  async getScoreEvents(matchId: string): Promise<ScoreEvent[]> {
    return Array.from(this.scoreEvents.values()).filter(e => e.matchId === matchId);
  }

  async createScoreEvent(insertScoreEvent: InsertScoreEvent): Promise<ScoreEvent> {
    const scoreEvent: ScoreEvent = {
      ...insertScoreEvent,
      id: randomUUID(),
      createdAt: new Date(),
    };
    this.scoreEvents.set(scoreEvent.id, scoreEvent);
    return scoreEvent;
  }

  // Sponsor methods
  async getSponsors(tournamentId: string): Promise<Sponsor[]> {
    return Array.from(this.sponsors.values()).filter(s => s.tournamentId === tournamentId);
  }

  async createSponsor(insertSponsor: InsertSponsor): Promise<Sponsor> {
    const sponsor: Sponsor = {
      ...insertSponsor,
      id: randomUUID(),
    };
    this.sponsors.set(sponsor.id, sponsor);
    return sponsor;
  }

  // Landing Page methods
  async getLandingPage(tournamentId: string): Promise<LandingPage | undefined> {
    return Array.from(this.landingPages.values()).find(lp => lp.tournamentId === tournamentId);
  }

  async createLandingPage(insertLandingPage: InsertLandingPage): Promise<LandingPage> {
    const landingPage: LandingPage = {
      ...insertLandingPage,
      id: randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.landingPages.set(landingPage.id, landingPage);
    return landingPage;
  }

  async updateLandingPage(tournamentId: string, updates: Partial<InsertLandingPage>): Promise<LandingPage | undefined> {
    const existing = await this.getLandingPage(tournamentId);
    if (!existing) return undefined;

    const updated: LandingPage = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.landingPages.set(existing.id, updated);
    return updated;
  }

  // Invite methods
  async getInvites(tournamentId: string): Promise<Invite[]> {
    return Array.from(this.invites.values()).filter(i => i.tournamentId === tournamentId);
  }

  async createInvite(insertInvite: InsertInvite): Promise<Invite> {
    const invite: Invite = {
      ...insertInvite,
      id: randomUUID(),
      createdAt: new Date(),
    };
    this.invites.set(invite.id, invite);
    return invite;
  }
}

// Database Storage Implementation
export class DrizzleStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email));
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values({ ...user, id: randomUUID() }).returning();
    return result[0];
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const result = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  }

  // Disciplines
  async getDisciplines(): Promise<Discipline[]> {
    return await db.select().from(disciplines);
  }

  async getDiscipline(id: string): Promise<Discipline | undefined> {
    const result = await db.select().from(disciplines).where(eq(disciplines.id, id));
    return result[0];
  }

  async createDiscipline(discipline: InsertDiscipline): Promise<Discipline> {
    const result = await db.insert(disciplines).values({ ...discipline, id: randomUUID() }).returning();
    return result[0];
  }

  // Tournaments
  async getTournaments(filters?: { status?: string; disciplineId?: string }): Promise<Tournament[]> {
    let query = db.select().from(tournaments);
    if (filters?.status) {
      query = query.where(eq(tournaments.status, filters.status as any));
    }
    if (filters?.disciplineId) {
      query = query.where(eq(tournaments.disciplineId, filters.disciplineId));
    }
    return await query;
  }

  async getTournament(id: string): Promise<Tournament | undefined> {
    const result = await db.select().from(tournaments).where(eq(tournaments.id, id));
    return result[0];
  }

  async createTournament(tournament: InsertTournament): Promise<Tournament> {
    const result = await db.insert(tournaments).values({ ...tournament, id: randomUUID() }).returning();
    return result[0];
  }

  async updateTournament(id: string, tournament: Partial<InsertTournament>): Promise<Tournament | undefined> {
    const result = await db.update(tournaments).set(tournament).where(eq(tournaments.id, id)).returning();
    return result[0];
  }

  // Teams
  async getTeams(): Promise<Team[]> {
    return await db.select().from(teams);
  }

  async getTeam(id: string): Promise<Team | undefined> {
    const result = await db.select().from(teams).where(eq(teams.id, id));
    return result[0];
  }

  async createTeam(team: InsertTeam): Promise<Team> {
    const result = await db.insert(teams).values({ ...team, id: randomUUID() }).returning();
    return result[0];
  }

  // Participants
  async getParticipants(tournamentId: string): Promise<Participant[]> {
    return await db.select().from(participants).where(eq(participants.tournamentId, tournamentId));
  }

  async createParticipant(participant: InsertParticipant): Promise<Participant> {
    const result = await db.insert(participants).values({ ...participant, id: randomUUID() }).returning();
    return result[0];
  }

  async updateParticipant(id: string, participant: Partial<InsertParticipant>): Promise<Participant | undefined> {
    const result = await db.update(participants).set(participant).where(eq(participants.id, id)).returning();
    return result[0];
  }

  // Divisions  
  async getDivisions(tournamentId: string): Promise<Division[]> {
    return await db.select().from(divisions).where(eq(divisions.tournamentId, tournamentId));
  }

  async createDivision(division: InsertDivision): Promise<Division> {
    const result = await db.insert(divisions).values({ ...division, id: randomUUID() }).returning();
    return result[0];
  }

  // Matches
  async getMatches(tournamentId: string): Promise<Match[]> {
    return await db.select().from(matches).where(eq(matches.tournamentId, tournamentId));
  }

  async getMatch(id: string): Promise<Match | undefined> {
    const result = await db.select().from(matches).where(eq(matches.id, id));
    return result[0];
  }

  async createMatch(match: InsertMatch): Promise<Match> {
    const result = await db.insert(matches).values({ ...match, id: randomUUID() }).returning();
    return result[0];
  }

  async updateMatch(id: string, match: Partial<InsertMatch>): Promise<Match | undefined> {
    const result = await db.update(matches).set(match).where(eq(matches.id, id)).returning();
    return result[0];
  }

  // Score Events
  async getScoreEvents(matchId: string): Promise<ScoreEvent[]> {
    return await db.select().from(scoreEvents).where(eq(scoreEvents.matchId, matchId));
  }

  async createScoreEvent(event: InsertScoreEvent): Promise<ScoreEvent> {
    const result = await db.insert(scoreEvents).values({ ...event, id: randomUUID() }).returning();
    return result[0];
  }

  // Sponsors
  async getSponsors(tournamentId: string): Promise<Sponsor[]> {
    return await db.select().from(sponsors).where(eq(sponsors.tournamentId, tournamentId));
  }

  async createSponsor(sponsor: InsertSponsor): Promise<Sponsor> {
    const result = await db.insert(sponsors).values({ ...sponsor, id: randomUUID() }).returning();
    return result[0];
  }

  // Landing Pages
  async getLandingPage(tournamentId: string): Promise<LandingPage | undefined> {
    const result = await db.select().from(landingPages).where(eq(landingPages.tournamentId, tournamentId));
    return result[0];
  }

  async createLandingPage(landingPage: InsertLandingPage): Promise<LandingPage> {
    const result = await db.insert(landingPages).values({ ...landingPage, id: randomUUID() }).returning();
    return result[0];
  }

  async updateLandingPage(tournamentId: string, updates: Partial<InsertLandingPage>): Promise<LandingPage | undefined> {
    const result = await db.update(landingPages).set(updates).where(eq(landingPages.tournamentId, tournamentId)).returning();
    return result[0];
  }

  // Invites
  async getInvites(tournamentId: string): Promise<Invite[]> {
    return await db.select().from(invites).where(eq(invites.tournamentId, tournamentId));
  }

  async createInvite(invite: InsertInvite): Promise<Invite> {
    const result = await db.insert(invites).values({ ...invite, id: randomUUID() }).returning();
    return result[0];
  }
}

// Seed data function
async function seedDatabase() {
  try {
    // Check if data already exists
    const existingDisciplines = await db.select().from(disciplines).limit(1);
    if (existingDisciplines.length > 0) {
      return; // Data already seeded
    }

    // Create sample disciplines
    const disciplineData = [
      { id: "disc_football", category: "SPORT" as const, name: "Football" },
      { id: "disc_basketball", category: "SPORT" as const, name: "Basketball" },
      { id: "disc_pickleball", category: "SPORT" as const, name: "Pickleball" },
      { id: "disc_dota", category: "ESPORT" as const, name: "Dota 2" },
      { id: "disc_lol", category: "ESPORT" as const, name: "League of Legends" },
    ];

    await db.insert(disciplines).values(disciplineData);

    // Create sample organizer
    await db.insert(users).values({
      id: "user_organizer",
      email: "organizer@tournament.com",
      name: "Tournament Organizer",
      role: "organizer",
    });

    // Create sample teams
    const teamData = [
      { id: "team_1", name: "Thunder Bolts", tag: "TB", type: "team" },
      { id: "team_2", name: "Fire Dragons", tag: "FD", type: "team" },
      { id: "team_3", name: "Ice Wolves", tag: "IW", type: "team" },
      { id: "team_4", name: "Storm Eagles", tag: "SE", type: "team" },
      { id: "team_5", name: "Night Hawks", tag: "NH", type: "team" },
      { id: "team_6", name: "Cyber Knights", tag: "CK", type: "team" },
      { id: "team_7", name: "Shadow Runners", tag: "SR", type: "team" },
      { id: "team_8", name: "Phoenix Rising", tag: "PR", type: "team" }
    ] as const;

    await db.insert(teams).values(teamData);

    console.log("Database seeded successfully");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}

// Initialize and export storage
const storage = new DrizzleStorage();
seedDatabase(); // Seed on startup
export { storage };
