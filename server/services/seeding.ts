import { randomUUID } from "crypto";
import type { 
  Participant, 
  Match, 
  Division, 
  InsertMatch, 
  InsertDivision 
} from "@shared/schema";

export interface SeedingOptions {
  method: 'manual' | 'random' | 'balanced';
  participants: Participant[];
  formatType: 'PLAYOFF' | 'GROUP' | 'SWISS';
  settingsJson: any;
}

export interface BracketGenerationResult {
  divisions: InsertDivision[];
  matches: InsertMatch[];
}

export class SeedingService {
  /**
   * Generate tournament bracket based on seeding and format
   */
  static generateBracket(
    tournamentId: string,
    options: SeedingOptions
  ): BracketGenerationResult {
    const { participants, formatType, settingsJson } = options;
    
    // Filter only approved participants
    const approvedParticipants = participants.filter(p => p.approvedAt);
    
    if (approvedParticipants.length < 2) {
      throw new Error('At least 2 approved participants required to generate bracket');
    }

    // Sort by seed (participants without seed go to end)
    const seededParticipants = approvedParticipants.sort((a, b) => {
      if (a.seed === null || a.seed === undefined) return 1;
      if (b.seed === null || b.seed === undefined) return -1;
      return a.seed - b.seed;
    });

    switch (formatType) {
      case 'PLAYOFF':
        return this.generatePlayoffBracket(tournamentId, seededParticipants, settingsJson);
      case 'GROUP':
        return this.generateGroupBracket(tournamentId, seededParticipants, settingsJson);
      case 'SWISS':
        return this.generateSwissBracket(tournamentId, seededParticipants, settingsJson);
      default:
        throw new Error(`Unsupported format type: ${formatType}`);
    }
  }

  /**
   * Generate single/double elimination playoff bracket
   */
  private static generatePlayoffBracket(
    tournamentId: string,
    participants: Participant[],
    settings: any
  ): BracketGenerationResult {
    const participantCount = participants.length;
    const bracketSize = this.getNextPowerOfTwo(participantCount);
    const byesCount = bracketSize - participantCount;

    // Create main bracket division
    const mainDivision: InsertDivision = {
      tournamentId,
      name: "Main Bracket",
      type: "PLAYOFF",
      order: 1,
      groupsJson: null
    };

    const divisions = [mainDivision];
    const matches: InsertMatch[] = [];

    // Calculate number of rounds
    const rounds = Math.log2(bracketSize);

    // Generate matches for each round
    for (let round = 1; round <= rounds; round++) {
      const matchesInRound = bracketSize / Math.pow(2, round);
      
      for (let matchIndex = 0; matchIndex < matchesInRound; matchIndex++) {
        const match: InsertMatch = {
          tournamentId,
          divisionId: mainDivision.id || randomUUID(), // Will be set when division is created
          round,
          bestOf: settings.bestOf || 1,
          scheduledAt: null,
          venue: null,
          homeParticipantId: null,
          awayParticipantId: null,
          status: "PENDING",
          resultJson: null
        };

        // For first round, assign participants
        if (round === 1) {
          const homeIndex = matchIndex * 2;
          const awayIndex = matchIndex * 2 + 1;

          // Handle byes - participants with byes advance automatically
          if (homeIndex < participants.length) {
            match.homeParticipantId = participants[homeIndex].id;
          }
          if (awayIndex < participants.length) {
            match.awayParticipantId = participants[awayIndex].id;
          }

          // If one participant has a bye, they auto-advance
          if (match.homeParticipantId && !match.awayParticipantId) {
            match.status = "FINAL";
            match.resultJson = { score: { home: 1, away: 0 }, bye: true };
          } else if (!match.homeParticipantId && match.awayParticipantId) {
            match.status = "FINAL";
            match.resultJson = { score: { home: 0, away: 1 }, bye: true };
          }
        }

        matches.push(match);
      }
    }

    // Add third place match if enabled
    if (settings.thirdPlace && rounds >= 2) {
      const thirdPlaceMatch: InsertMatch = {
        tournamentId,
        divisionId: mainDivision.id || randomUUID(),
        round: rounds, // Same round as final
        bestOf: settings.bestOf || 1,
        scheduledAt: null,
        venue: null,
        homeParticipantId: null,
        awayParticipantId: null,
        status: "PENDING",
        resultJson: null
      };
      matches.push(thirdPlaceMatch);
    }

    return { divisions, matches };
  }

  /**
   * Generate round-robin group stage bracket
   */
  private static generateGroupBracket(
    tournamentId: string,
    participants: Participant[],
    settings: any
  ): BracketGenerationResult {
    const groupSize = settings.groupSize || 4;
    const groupCount = Math.ceil(participants.length / groupSize);
    
    const divisions: InsertDivision[] = [];
    const matches: InsertMatch[] = [];

    // Create groups using snake seeding
    const groups: Participant[][] = Array.from({ length: groupCount }, () => []);
    
    for (let i = 0; i < participants.length; i++) {
      const groupIndex = Math.floor(i / groupSize);
      if (groupIndex < groupCount) {
        groups[groupIndex].push(participants[i]);
      }
    }

    // Create division for each group
    for (let groupIndex = 0; groupIndex < groups.length; groupIndex++) {
      const group = groups[groupIndex];
      if (group.length < 2) continue; // Skip groups with less than 2 participants

      const division: InsertDivision = {
        tournamentId,
        name: `Group ${String.fromCharCode(65 + groupIndex)}`, // A, B, C, etc.
        type: "GROUP",
        order: groupIndex + 1,
        groupsJson: {
          participants: group.map(p => p.id),
          standings: [],
          pointsConfig: { win: 3, draw: 1, loss: 0 }
        }
      };

      divisions.push(division);

      // Generate round-robin matches for this group
      for (let i = 0; i < group.length; i++) {
        for (let j = i + 1; j < group.length; j++) {
          const match: InsertMatch = {
            tournamentId,
            divisionId: division.id || randomUUID(),
            round: 1, // All group matches are round 1
            bestOf: settings.bestOf || 1,
            scheduledAt: null,
            venue: null,
            homeParticipantId: group[i].id,
            awayParticipantId: group[j].id,
            status: "PENDING",
            resultJson: null
          };

          matches.push(match);
        }
      }
    }

    // TODO: Add playoff stage for top teams from groups if advanceCount is set
    
    return { divisions, matches };
  }

  /**
   * Generate Swiss system bracket
   */
  private static generateSwissBracket(
    tournamentId: string,
    participants: Participant[],
    settings: any
  ): BracketGenerationResult {
    const rounds = settings.rounds || Math.ceil(Math.log2(participants.length));
    
    const division: InsertDivision = {
      tournamentId,
      name: "Swiss System",
      type: "SWISS",
      order: 1,
      groupsJson: {
        participants: participants.map(p => p.id),
        rounds,
        standings: participants.map(p => ({
          participantId: p.id,
          points: 0,
          buchholz: 0,
          opponents: []
        }))
      }
    };

    const divisions = [division];
    const matches: InsertMatch[] = [];

    // Generate first round matches (random or seeded pairing)
    const firstRoundMatches = this.generateSwissRoundMatches(
      tournamentId,
      division.id || randomUUID(),
      participants,
      1,
      []
    );

    matches.push(...firstRoundMatches);

    return { divisions, matches };
  }

  /**
   * Generate matches for a Swiss round
   */
  private static generateSwissRoundMatches(
    tournamentId: string,
    divisionId: string,
    participants: Participant[],
    round: number,
    previousMatches: Match[]
  ): InsertMatch[] {
    const matches: InsertMatch[] = [];
    const paired = new Set<string>();

    // For first round, use seeded pairing
    if (round === 1) {
      for (let i = 0; i < participants.length; i += 2) {
        if (i + 1 < participants.length) {
          matches.push({
            tournamentId,
            divisionId,
            round,
            bestOf: 1,
            scheduledAt: null,
            venue: null,
            homeParticipantId: participants[i].id,
            awayParticipantId: participants[i + 1].id,
            status: "PENDING",
            resultJson: null
          });
        }
      }
    } else {
      // For subsequent rounds, pair by score/points
      // This is a simplified implementation - real Swiss pairing is more complex
      const shuffled = [...participants].sort(() => Math.random() - 0.5);
      
      for (let i = 0; i < shuffled.length; i += 2) {
        if (i + 1 < shuffled.length && 
            !paired.has(shuffled[i].id) && 
            !paired.has(shuffled[i + 1].id)) {
          
          matches.push({
            tournamentId,
            divisionId,
            round,
            bestOf: 1,
            scheduledAt: null,
            venue: null,
            homeParticipantId: shuffled[i].id,
            awayParticipantId: shuffled[i + 1].id,
            status: "PENDING",
            resultJson: null
          });

          paired.add(shuffled[i].id);
          paired.add(shuffled[i + 1].id);
        }
      }
    }

    return matches;
  }

  /**
   * Get next power of 2 for bracket size
   */
  private static getNextPowerOfTwo(n: number): number {
    return Math.pow(2, Math.ceil(Math.log2(n)));
  }

  /**
   * Validate seeding configuration
   */
  static validateSeeding(participants: Participant[], formatType: string): string[] {
    const errors: string[] = [];
    const approvedCount = participants.filter(p => p.approvedAt).length;

    if (approvedCount < 2) {
      errors.push('At least 2 approved participants required');
    }

    switch (formatType) {
      case 'SWISS':
        if (approvedCount < 4) {
          errors.push('Swiss format requires at least 4 participants');
        }
        break;
      case 'GROUP':
        if (approvedCount < 6) {
          errors.push('Group format works best with at least 6 participants');
        }
        break;
    }

    // Check for duplicate seeds
    const seeds = participants
      .filter(p => p.seed !== null && p.seed !== undefined)
      .map(p => p.seed);
    
    const duplicateSeeds = seeds.filter((seed, index) => seeds.indexOf(seed) !== index);
    if (duplicateSeeds.length > 0) {
      errors.push(`Duplicate seeds found: ${duplicateSeeds.join(', ')}`);
    }

    return errors;
  }

  /**
   * Auto-assign seeds to participants
   */
  static autoSeed(participants: Participant[], method: 'random' | 'balanced' = 'random'): Participant[] {
    const approved = participants.filter(p => p.approvedAt);
    
    if (method === 'random') {
      // Randomize and assign seeds
      const shuffled = [...approved].sort(() => Math.random() - 0.5);
      return shuffled.map((p, index) => ({
        ...p,
        seed: index + 1
      }));
    }

    // For 'balanced', we could implement team rating-based seeding
    // For now, just return sequential seeding
    return approved.map((p, index) => ({
      ...p,
      seed: index + 1
    }));
  }
}
