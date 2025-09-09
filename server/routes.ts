import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./auth";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { z } from "zod";
import { 
  insertTournamentSchema, 
  insertParticipantSchema, 
  insertMatchSchema,
  insertScoreEventSchema,
  insertLandingPageSchema,
  insertTeamSchema,
  insertSponsorSchema,
  loginUserSchema,
  registerUserSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  setupAuth(app);

  // Object Storage Routes
  
  // Serve public objects (tournament images, etc.)
  app.get("/public-objects/:filePath(*)", async (req, res) => {
    const filePath = req.params.filePath;
    const objectStorageService = new ObjectStorageService();
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get upload URL for tournament images
  app.post("/api/v1/objects/upload", isAuthenticated, async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  // Serve private objects (uploaded tournament images)
  app.get("/objects/:objectPath(*)", async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error serving object:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Update tournament with image URL after upload
  app.put("/api/v1/tournaments/:id/image", isAuthenticated, async (req: any, res) => {
    if (!req.body.imageURL) {
      return res.status(400).json({ error: "imageURL is required" });
    }

    try {
      // Check if tournament exists and if user is the owner
      const tournament = await storage.getTournament(req.params.id);
      if (!tournament) {
        return res.status(404).json({ error: "Tournament not found" });
      }
      
      // Only allow the tournament creator to update the image
      if (tournament.organizerId !== req.user.id) {
        return res.status(403).json({ error: "Access denied. Only the tournament creator can update this tournament." });
      }

      const objectStorageService = new ObjectStorageService();
      const objectPath = objectStorageService.normalizeObjectEntityPath(req.body.imageURL);

      // Update tournament with image URL
      const updatedTournament = await storage.updateTournament(req.params.id, { 
        imageUrl: objectPath 
      });

      res.status(200).json({
        tournament: updatedTournament,
        objectPath: objectPath,
      });
    } catch (error) {
      console.error("Error updating tournament image:", error);
      res.status(500).json({ error: "Internal server error" });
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
        organizerId: req.user.id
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
      // First check if tournament exists and if user is the owner
      const existingTournament = await storage.getTournament(req.params.id);
      if (!existingTournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      
      // Only allow the tournament creator to update it
      if (existingTournament.organizerId !== req.user.id) {
        return res.status(403).json({ message: "Access denied. Only the tournament creator can modify this tournament." });
      }

      const updates = insertTournamentSchema.partial().parse(req.body);
      const tournament = await storage.updateTournament(req.params.id, updates);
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

  // POST /api/v1/tournaments/:id/participants - Add participant (protected)
  app.post("/api/v1/tournaments/:id/participants", isAuthenticated, async (req: any, res) => {
    try {
      // Check if tournament exists and if user is the owner
      const tournament = await storage.getTournament(req.params.id);
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      
      // Only allow the tournament creator to add participants
      if (tournament.organizerId !== req.user.id) {
        return res.status(403).json({ message: "Access denied. Only the tournament creator can add participants." });
      }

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

  // PATCH /api/v1/matches/:id - Update match (protected)
  app.patch("/api/v1/matches/:id", isAuthenticated, async (req: any, res) => {
    try {
      // First get the match to find its tournament
      const match = await storage.getMatch(req.params.id);
      if (!match) {
        return res.status(404).json({ message: "Match not found" });
      }
      
      // Check if tournament exists and if user is the owner
      const tournament = await storage.getTournament(match.tournamentId);
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      
      // Only allow the tournament creator to update matches
      if (tournament.organizerId !== req.user.id) {
        return res.status(403).json({ message: "Access denied. Only the tournament creator can update matches." });
      }

      const updates = insertMatchSchema.partial().parse(req.body);
      const updatedMatch = await storage.updateMatch(req.params.id, updates);
      res.json(updatedMatch);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update match" });
    }
  });

  // POST /api/v1/matches/:id/report - Report match score (protected)
  app.post("/api/v1/matches/:id/report", isAuthenticated, async (req: any, res) => {
    try {
      // First get the match to find its tournament
      const existingMatch = await storage.getMatch(req.params.id);
      if (!existingMatch) {
        return res.status(404).json({ message: "Match not found" });
      }
      
      // Check if tournament exists and if user is the owner
      const tournament = await storage.getTournament(existingMatch.tournamentId);
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      
      // Only allow the tournament creator to report match scores
      if (tournament.organizerId !== req.user.id) {
        return res.status(403).json({ message: "Access denied. Only the tournament creator can report match scores." });
      }

      const { score, events } = req.body;
      
      // Update match with result
      const match = await storage.updateMatch(req.params.id, {
        resultJson: { score, events },
        status: "REPORTED"
      });
      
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

  // POST /api/v1/tournaments/:id/sponsors - Add sponsor (protected)
  app.post("/api/v1/tournaments/:id/sponsors", isAuthenticated, async (req: any, res) => {
    try {
      // Check if tournament exists and if user is the owner
      const tournament = await storage.getTournament(req.params.id);
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      
      // Only allow the tournament creator to add sponsors
      if (tournament.organizerId !== req.user.id) {
        return res.status(403).json({ message: "Access denied. Only the tournament creator can add sponsors." });
      }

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

  // POST /api/v1/tournaments/:id/landing/generate - Generate landing page (protected)
  app.post("/api/v1/tournaments/:id/landing/generate", isAuthenticated, async (req: any, res) => {
    try {
      const tournament = await storage.getTournament(req.params.id);
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      
      // Only allow the tournament creator to generate landing pages
      if (tournament.organizerId !== req.user.id) {
        return res.status(403).json({ message: "Access denied. Only the tournament creator can generate landing pages." });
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

  // POST /api/v1/tournaments/:id/publish - Publish tournament (protected)
  app.post("/api/v1/tournaments/:id/publish", isAuthenticated, async (req: any, res) => {
    try {
      // Check if tournament exists and if user is the owner
      const existingTournament = await storage.getTournament(req.params.id);
      if (!existingTournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      
      // Only allow the tournament creator to publish it
      if (existingTournament.organizerId !== req.user.id) {
        return res.status(403).json({ message: "Access denied. Only the tournament creator can publish this tournament." });
      }

      const tournament = await storage.updateTournament(req.params.id, {
        status: "OPEN_REGISTRATION"
      });
      
      res.json(tournament);
    } catch (error) {
      res.status(500).json({ message: "Failed to publish tournament" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
