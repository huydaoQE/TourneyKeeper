import { apiRequest } from "@/lib/queryClient";
import type { 
  Tournament, 
  InsertTournament, 
  Participant, 
  Match, 
  Team,
  Discipline,
  LandingPage,
  Sponsor 
} from "@shared/schema";

export const api = {
  // Tournaments
  tournaments: {
    list: (filters?: { status?: string; disciplineId?: string }) => 
      `/api/v1/tournaments${filters ? `?${new URLSearchParams(filters).toString()}` : ''}`,
    
    get: (id: string) => `/api/v1/tournaments/${id}`,
    
    create: async (tournament: InsertTournament): Promise<Tournament> => {
      const res = await apiRequest("POST", "/api/v1/tournaments", tournament);
      return res.json();
    },
    
    update: async (id: string, tournament: Partial<InsertTournament>): Promise<Tournament> => {
      const res = await apiRequest("PATCH", `/api/v1/tournaments/${id}`, tournament);
      return res.json();
    },
    
    publish: async (id: string): Promise<Tournament> => {
      const res = await apiRequest("POST", `/api/v1/tournaments/${id}/publish`);
      return res.json();
    },
    
    getBracket: (id: string) => `/api/v1/tournaments/${id}/bracket`,
    
    getParticipants: (id: string) => `/api/v1/tournaments/${id}/participants`,
    
    addParticipant: async (tournamentId: string, participant: Omit<Participant, 'id' | 'tournamentId'>): Promise<Participant> => {
      const res = await apiRequest("POST", `/api/v1/tournaments/${tournamentId}/participants`, participant);
      return res.json();
    }
  },

  // Disciplines
  disciplines: {
    list: () => "/api/v1/disciplines"
  },

  // Teams  
  teams: {
    list: () => "/api/v1/teams",
    
    create: async (team: { name: string; tag?: string; logoUrl?: string }): Promise<Team> => {
      const res = await apiRequest("POST", "/api/v1/teams", team);
      return res.json();
    }
  },

  // Matches
  matches: {
    update: async (id: string, match: Partial<Match>): Promise<Match> => {
      const res = await apiRequest("PATCH", `/api/v1/matches/${id}`, match);
      return res.json();
    },
    
    reportScore: async (id: string, score: any, events?: any[]): Promise<Match> => {
      const res = await apiRequest("POST", `/api/v1/matches/${id}/report`, { score, events });
      return res.json();
    }
  },

  // Landing Pages
  landingPages: {
    get: (tournamentId: string) => `/api/v1/tournaments/${tournamentId}/landing`,
    
    generate: async (tournamentId: string): Promise<LandingPage> => {
      const res = await apiRequest("POST", `/api/v1/tournaments/${tournamentId}/landing/generate`);
      return res.json();
    }
  },

  // Sponsors
  sponsors: {
    list: (tournamentId: string) => `/api/v1/tournaments/${tournamentId}/sponsors`,
    
    add: async (tournamentId: string, sponsor: Omit<Sponsor, 'id' | 'tournamentId'>): Promise<Sponsor> => {
      const res = await apiRequest("POST", `/api/v1/tournaments/${tournamentId}/sponsors`, sponsor);
      return res.json();
    }
  }
};
