import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { z } from "zod";
import { 
  insertTournamentSchema, 
  insertParticipantSchema, 
  insertMatchSchema,
  insertScoreEventSchema,
  insertLandingPageSchema,
  insertTeamSchema,
  insertSponsorSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  // GET /api/v1/disciplines - List all disciplines
  app.get("/api/v1/disciplines", async (req, res) => {
    try {
      const disciplines = await storage.getDisciplines();
      res.json(disciplines);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch disciplines" });
    }
  });

  // GET /api/v1/tournaments - List tournaments with filters
  app.get("/api/v1/tournaments", async (req, res) => {
    try {
      const { status, disciplineId } = req.query;
      const tournaments = await storage.getTournaments({
        status: status as string,
        disciplineId: disciplineId as string
      });
      res.json(tournaments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tournaments" });
    }
  });

  // GET /api/v1/tournaments/:id - Get tournament details
  app.get("/api/v1/tournaments/:id", async (req, res) => {
    try {
      const tournament = await storage.getTournament(req.params.id);
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      res.json(tournament);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tournament" });
    }
  });

  // POST /api/v1/tournaments - Create tournament (protected)
  app.post("/api/v1/tournaments", isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertTournamentSchema.parse(req.body);
      // Use the authenticated user's ID as the organizer
      const tournamentData = {
        ...validatedData,
        organizerId: req.user.claims.sub
      };
      const tournament = await storage.createTournament(tournamentData);
      res.status(201).json(tournament);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create tournament" });
    }
  });

  // PATCH /api/v1/tournaments/:id - Update tournament (protected)
  app.patch("/api/v1/tournaments/:id", isAuthenticated, async (req: any, res) => {
    try {
      const updates = insertTournamentSchema.partial().parse(req.body);
      const tournament = await storage.updateTournament(req.params.id, updates);
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      res.json(tournament);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update tournament" });
    }
  });

  // GET /api/v1/tournaments/:id/participants - Get tournament participants
  app.get("/api/v1/tournaments/:id/participants", async (req, res) => {
    try {
      const participants = await storage.getParticipants(req.params.id);
      res.json(participants);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch participants" });
    }
  });

  // POST /api/v1/tournaments/:id/participants - Add participant
  app.post("/api/v1/tournaments/:id/participants", async (req, res) => {
    try {
      const validatedData = insertParticipantSchema.parse({
        ...req.body,
        tournamentId: req.params.id
      });
      const participant = await storage.createParticipant(validatedData);
      res.status(201).json(participant);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to add participant" });
    }
  });

  // GET /api/v1/tournaments/:id/matches - Get tournament matches
  app.get("/api/v1/tournaments/:id/matches", async (req, res) => {
    try {
      const matches = await storage.getMatches(req.params.id);
      res.json(matches);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch matches" });
    }
  });

  // GET /api/v1/tournaments/:id/bracket - Get tournament bracket data
  app.get("/api/v1/tournaments/:id/bracket", async (req, res) => {
    try {
      const tournament = await storage.getTournament(req.params.id);
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      
      const divisions = await storage.getDivisions(req.params.id);
      const matches = await storage.getMatches(req.params.id);
      const participants = await storage.getParticipants(req.params.id);
      
      res.json({
        tournament,
        divisions,
        matches,
        participants
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch bracket data" });
    }
  });

  // PATCH /api/v1/matches/:id - Update match
  app.patch("/api/v1/matches/:id", async (req, res) => {
    try {
      const updates = insertMatchSchema.partial().parse(req.body);
      const match = await storage.updateMatch(req.params.id, updates);
      if (!match) {
        return res.status(404).json({ message: "Match not found" });
      }
      res.json(match);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update match" });
    }
  });

  // POST /api/v1/matches/:id/report - Report match score
  app.post("/api/v1/matches/:id/report", async (req, res) => {
    try {
      const { score, events } = req.body;
      
      // Update match with result
      const match = await storage.updateMatch(req.params.id, {
        resultJson: { score, events },
        status: "REPORTED"
      });
      
      if (!match) {
        return res.status(404).json({ message: "Match not found" });
      }
      
      // Create score events if provided
      if (events && Array.isArray(events)) {
        for (const event of events) {
          const validatedEvent = insertScoreEventSchema.parse({
            ...event,
            matchId: req.params.id
          });
          await storage.createScoreEvent(validatedEvent);
        }
      }
      
      res.json(match);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to report match" });
    }
  });

  // GET /api/v1/teams - Get all teams
  app.get("/api/v1/teams", async (req, res) => {
    try {
      const teams = await storage.getTeams();
      res.json(teams);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch teams" });
    }
  });

  // POST /api/v1/teams - Create team
  app.post("/api/v1/teams", async (req, res) => {
    try {
      const validatedData = insertTeamSchema.parse(req.body);
      const team = await storage.createTeam(validatedData);
      res.status(201).json(team);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create team" });
    }
  });

  // GET /api/v1/tournaments/:id/sponsors - Get tournament sponsors
  app.get("/api/v1/tournaments/:id/sponsors", async (req, res) => {
    try {
      const sponsors = await storage.getSponsors(req.params.id);
      res.json(sponsors);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch sponsors" });
    }
  });

  // POST /api/v1/tournaments/:id/sponsors - Add sponsor
  app.post("/api/v1/tournaments/:id/sponsors", async (req, res) => {
    try {
      const validatedData = insertSponsorSchema.parse({
        ...req.body,
        tournamentId: req.params.id
      });
      const sponsor = await storage.createSponsor(validatedData);
      res.status(201).json(sponsor);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to add sponsor" });
    }
  });

  // GET /api/v1/tournaments/:id/landing - Get landing page
  app.get("/api/v1/tournaments/:id/landing", async (req, res) => {
    try {
      const landingPage = await storage.getLandingPage(req.params.id);
      if (!landingPage) {
        return res.status(404).json({ message: "Landing page not found" });
      }
      res.json(landingPage);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch landing page" });
    }
  });

  // POST /api/v1/tournaments/:id/landing/generate - Generate landing page
  app.post("/api/v1/tournaments/:id/landing/generate", async (req, res) => {
    try {
      const tournament = await storage.getTournament(req.params.id);
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }

      // Generate AI landing page content
      const contentJson = {
        hero: {
          title: tournament.name,
          subtitle: tournament.slogan || "Join the ultimate competition",
          ctaLabel: "Register Now",
          ctaHref: `/tournaments/${tournament.id}#register`
        },
        highlights: [
          { label: "Format", value: tournament.formatType },
          { label: "Starts", value: tournament.startsAt?.toLocaleDateString() || "TBD" },
          { label: "Location", value: tournament.location || "Online" }
        ],
        timeline: [
          { title: "Registration", date: tournament.regStart?.toLocaleDateString() || "TBD" },
          { title: "Tournament Start", date: tournament.startsAt?.toLocaleDateString() || "TBD" }
        ],
        prizes: [
          { place: "Champion", reward: "Glory and Recognition" }
        ],
        faq: [
          { q: "How do I register?", a: "Click the register button and follow the instructions." },
          { q: "What are the rules?", a: "Standard tournament rules apply. Details will be provided upon registration." }
        ],
        sponsors: []
      };

      const landingPage = await storage.createLandingPage({
        tournamentId: req.params.id,
        contentJson,
        status: "draft"
      });

      res.status(201).json(landingPage);
    } catch (error) {
      res.status(500).json({ message: "Failed to generate landing page" });
    }
  });

  // POST /api/v1/tournaments/:id/publish - Publish tournament
  app.post("/api/v1/tournaments/:id/publish", async (req, res) => {
    try {
      const tournament = await storage.updateTournament(req.params.id, {
        status: "OPEN_REGISTRATION"
      });
      
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      
      res.json(tournament);
    } catch (error) {
      res.status(500).json({ message: "Failed to publish tournament" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
