import type { Participant, Match } from "@shared/schema";

export interface SwissStanding {
  participantId: string;
  points: number;
  buchholz: number; // Sum of opponents' scores
  solkoff: number; // Sum of opponents' scores (different calculation)
  opponents: string[];
  results: ('W' | 'D' | 'L')[];
  tieBreakScore: number;
}

export interface SwissPairingOptions {
  avoidRepeats: boolean;
  colorBalance: boolean; // For chess-like games
  allowByes: boolean;
  minRating?: number;
  maxRating?: number;
}

export interface SwissPairingResult {
  pairings: SwissPairing[];
  byes: string[];
  errors: string[];
}

export interface SwissPairing {
  homeParticipantId: string;
  awayParticipantId: string;
  round: number;
  weight: number; // Quality of pairing (higher is better)
}

export class SwissService {
  /**
   * Generate pairings for a Swiss round
   */
  static generateRoundPairings(
    participants: Participant[],
    completedMatches: Match[],
    round: number,
    options: SwissPairingOptions = { avoidRepeats: true, colorBalance: false, allowByes: true }
  ): SwissPairingResult {
    const standings = this.calculateStandings(participants, completedMatches);
    const result: SwissPairingResult = {
      pairings: [],
      byes: [],
      errors: []
    };

    // Sort participants by score (and tiebreakers)
    const sortedStandings = standings.sort((a, b) => {
      if (a.points !== b.points) return b.points - a.points;
      if (a.buchholz !== b.buchholz) return b.buchholz - a.buchholz;
      if (a.solkoff !== b.solkoff) return b.solkoff - a.solkoff;
      return b.tieBreakScore - a.tieBreakScore;
    });

    const unpaired = new Set(sortedStandings.map(s => s.participantId));

    // Handle odd number of participants with bye
    if (unpaired.size % 2 === 1) {
      if (options.allowByes) {
        // Give bye to lowest-rated player who hasn't had a bye
        const byeCandidate = this.findByeCandidate(sortedStandings, completedMatches);
        if (byeCandidate) {
          result.byes.push(byeCandidate);
          unpaired.delete(byeCandidate);
        } else {
          result.errors.push('Cannot assign bye - all players have already had byes');
        }
      } else {
        result.errors.push('Odd number of participants and byes not allowed');
        return result;
      }
    }

    // Generate pairings using Swiss pairing algorithm
    const pairings = this.generateOptimalPairings(
      Array.from(unpaired),
      standings,
      completedMatches,
      options
    );

    result.pairings = pairings.map(p => ({
      homeParticipantId: p.player1,
      awayParticipantId: p.player2,
      round,
      weight: p.weight
    }));

    return result;
  }

  /**
   * Calculate current standings for all participants
   */
  static calculateStandings(
    participants: Participant[],
    completedMatches: Match[]
  ): SwissStanding[] {
    const standings: SwissStanding[] = participants.map(p => ({
      participantId: p.id,
      points: 0,
      buchholz: 0,
      solkoff: 0,
      opponents: [],
      results: [],
      tieBreakScore: 0
    }));

    const standingsMap = new Map(standings.map(s => [s.participantId, s]));

    // Process completed matches
    for (const match of completedMatches) {
      if (match.status !== 'FINAL' || !match.resultJson) continue;

      const homeId = match.homeParticipantId;
      const awayId = match.awayParticipantId;
      
      if (!homeId || !awayId) continue;

      const homeStanding = standingsMap.get(homeId);
      const awayStanding = standingsMap.get(awayId);

      if (!homeStanding || !awayStanding) continue;

      const result = match.resultJson as any;
      const homeScore = result.score?.home || 0;
      const awayScore = result.score?.away || 0;

      // Add opponents
      homeStanding.opponents.push(awayId);
      awayStanding.opponents.push(homeId);

      // Calculate points and results
      if (homeScore > awayScore) {
        homeStanding.points += 1;
        homeStanding.results.push('W');
        awayStanding.results.push('L');
      } else if (awayScore > homeScore) {
        awayStanding.points += 1;
        awayStanding.results.push('W');
        homeStanding.results.push('L');
      } else {
        homeStanding.points += 0.5;
        awayStanding.points += 0.5;
        homeStanding.results.push('D');
        awayStanding.results.push('D');
      }
    }

    // Calculate tiebreakers
    for (const standing of standings) {
      // Buchholz: sum of opponents' scores
      standing.buchholz = standing.opponents.reduce((sum, opponentId) => {
        const opponent = standingsMap.get(opponentId);
        return sum + (opponent?.points || 0);
      }, 0);

      // Solkoff: similar to Buchholz but may exclude lowest opponent score
      const opponentScores = standing.opponents.map(opponentId => {
        const opponent = standingsMap.get(opponentId);
        return opponent?.points || 0;
      }).sort((a, b) => b - a);

      standing.solkoff = opponentScores.length > 1 
        ? opponentScores.slice(0, -1).reduce((sum, score) => sum + score, 0)
        : standing.buchholz;

      // Additional tie-break score (can be customized)
      standing.tieBreakScore = standing.points * 100 + standing.buchholz * 10 + standing.solkoff;
    }

    return standings;
  }

  /**
   * Generate optimal pairings for remaining players
   */
  private static generateOptimalPairings(
    participantIds: string[],
    standings: SwissStanding[],
    completedMatches: Match[],
    options: SwissPairingOptions
  ): { player1: string; player2: string; weight: number }[] {
    const standingsMap = new Map(standings.map(s => [s.participantId, s]));
    const pairings: { player1: string; player2: string; weight: number }[] = [];
    const unpaired = new Set(participantIds);

    // Create matrix of all possible pairings with weights
    const pairingMatrix: Map<string, number> = new Map();
    
    for (let i = 0; i < participantIds.length; i++) {
      for (let j = i + 1; j < participantIds.length; j++) {
        const player1 = participantIds[i];
        const player2 = participantIds[j];
        const key = `${player1}-${player2}`;
        
        const weight = this.calculatePairingWeight(
          player1,
          player2,
          standingsMap,
          completedMatches,
          options
        );
        
        if (weight > 0) {
          pairingMatrix.set(key, weight);
        }
      }
    }

    // Greedy approach: repeatedly take the best available pairing
    while (unpaired.size >= 2) {
      let bestPairing: { player1: string; player2: string; weight: number } | null = null;
      let bestKey = '';

      for (const [key, weight] of pairingMatrix) {
        const [player1, player2] = key.split('-');
        
        if (unpaired.has(player1) && unpaired.has(player2)) {
          if (!bestPairing || weight > bestPairing.weight) {
            bestPairing = { player1, player2, weight };
            bestKey = key;
          }
        }
      }

      if (bestPairing) {
        pairings.push(bestPairing);
        unpaired.delete(bestPairing.player1);
        unpaired.delete(bestPairing.player2);
        pairingMatrix.delete(bestKey);
      } else {
        // No valid pairings left - this shouldn't happen in a well-designed system
        break;
      }
    }

    return pairings;
  }

  /**
   * Calculate weight/quality of a potential pairing
   */
  private static calculatePairingWeight(
    player1: string,
    player2: string,
    standingsMap: Map<string, SwissStanding>,
    completedMatches: Match[],
    options: SwissPairingOptions
  ): number {
    const standing1 = standingsMap.get(player1);
    const standing2 = standingsMap.get(player2);

    if (!standing1 || !standing2) return 0;

    let weight = 100; // Base weight

    // Penalty for score difference (prefer similar scores)
    const scoreDiff = Math.abs(standing1.points - standing2.points);
    weight -= scoreDiff * 50;

    // Heavy penalty for repeat pairings
    if (options.avoidRepeats && standing1.opponents.includes(player2)) {
      weight -= 200; // This should make repeat pairings very unlikely
    }

    // Bonus for similar rankings
    const rankDiff = Math.abs(
      (standing1.tieBreakScore - standing2.tieBreakScore) / Math.max(standing1.tieBreakScore, standing2.tieBreakScore, 1)
    );
    weight -= rankDiff * 30;

    // Color balance (for chess-like games)
    if (options.colorBalance) {
      // This would require tracking color history
      // For now, just a placeholder
      weight += Math.random() * 5 - 2.5;
    }

    return Math.max(0, weight);
  }

  /**
   * Find best candidate for a bye
   */
  private static findByeCandidate(
    standings: SwissStanding[],
    completedMatches: Match[]
  ): string | null {
    // Find players who haven't had a bye yet
    const byeHistory = new Set<string>();
    
    for (const match of completedMatches) {
      if (match.resultJson && (match.resultJson as any).bye) {
        if (match.homeParticipantId && !match.awayParticipantId) {
          byeHistory.add(match.homeParticipantId);
        } else if (match.awayParticipantId && !match.homeParticipantId) {
          byeHistory.add(match.awayParticipantId);
        }
      }
    }

    // Prefer lowest-ranked player who hasn't had a bye
    for (let i = standings.length - 1; i >= 0; i--) {
      const standing = standings[i];
      if (!byeHistory.has(standing.participantId)) {
        return standing.participantId;
      }
    }

    // If all players have had byes, give it to the lowest-ranked
    return standings.length > 0 ? standings[standings.length - 1].participantId : null;
  }

  /**
   * Validate Swiss tournament setup
   */
  static validateSwissSetup(
    participants: Participant[],
    rounds: number
  ): string[] {
    const errors: string[] = [];

    if (participants.length < 4) {
      errors.push('Swiss tournaments require at least 4 participants');
    }

    if (rounds < 3) {
      errors.push('Swiss tournaments should have at least 3 rounds');
    }

    if (rounds > participants.length - 1) {
      errors.push(`Too many rounds for ${participants.length} participants (max: ${participants.length - 1})`);
    }

    // Recommended rounds based on participant count
    const recommendedRounds = Math.ceil(Math.log2(participants.length));
    if (Math.abs(rounds - recommendedRounds) > 2) {
      errors.push(`Consider ${recommendedRounds} rounds for ${participants.length} participants`);
    }

    return errors;
  }

  /**
   * Calculate tournament progress
   */
  static calculateProgress(
    totalRounds: number,
    completedMatches: Match[]
  ): {
    currentRound: number;
    completedRounds: number;
    progressPercentage: number;
    isComplete: boolean;
  } {
    if (completedMatches.length === 0) {
      return {
        currentRound: 1,
        completedRounds: 0,
        progressPercentage: 0,
        isComplete: false
      };
    }

    const roundsWithMatches = new Set(completedMatches.map(m => m.round));
    const maxRound = Math.max(...Array.from(roundsWithMatches));
    
    // Count completed rounds (rounds where all matches are finished)
    let completedRounds = 0;
    for (let round = 1; round <= maxRound; round++) {
      const roundMatches = completedMatches.filter(m => m.round === round);
      const completedRoundMatches = roundMatches.filter(m => m.status === 'FINAL');
      
      if (roundMatches.length > 0 && roundMatches.length === completedRoundMatches.length) {
        completedRounds = round;
      }
    }

    const currentRound = Math.min(completedRounds + 1, totalRounds);
    const progressPercentage = (completedRounds / totalRounds) * 100;
    const isComplete = completedRounds >= totalRounds;

    return {
      currentRound,
      completedRounds,
      progressPercentage,
      isComplete
    };
  }

  /**
   * Generate final rankings for completed Swiss tournament
   */
  static generateFinalRankings(
    participants: Participant[],
    completedMatches: Match[]
  ): SwissStanding[] {
    const standings = this.calculateStandings(participants, completedMatches);
    
    return standings.sort((a, b) => {
      // Primary: points
      if (a.points !== b.points) return b.points - a.points;
      
      // Tiebreaker 1: Buchholz score
      if (a.buchholz !== b.buchholz) return b.buchholz - a.buchholz;
      
      // Tiebreaker 2: Solkoff score
      if (a.solkoff !== b.solkoff) return b.solkoff - a.solkoff;
      
      // Tiebreaker 3: Direct encounter (head-to-head)
      const h2hResult = this.getHeadToHeadResult(a.participantId, b.participantId, completedMatches);
      if (h2hResult !== 0) return h2hResult;
      
      // Final tiebreaker: random or seed-based
      return 0;
    });
  }

  /**
   * Get head-to-head result between two participants
   */
  private static getHeadToHeadResult(
    participant1: string,
    participant2: string,
    completedMatches: Match[]
  ): number {
    const h2hMatch = completedMatches.find(m =>
      m.status === 'FINAL' &&
      ((m.homeParticipantId === participant1 && m.awayParticipantId === participant2) ||
       (m.homeParticipantId === participant2 && m.awayParticipantId === participant1))
    );

    if (!h2hMatch || !h2hMatch.resultJson) return 0;

    const result = h2hMatch.resultJson as any;
    const homeScore = result.score?.home || 0;
    const awayScore = result.score?.away || 0;

    if (h2hMatch.homeParticipantId === participant1) {
      return homeScore > awayScore ? -1 : (awayScore > homeScore ? 1 : 0);
    } else {
      return awayScore > homeScore ? -1 : (homeScore > awayScore ? 1 : 0);
    }
  }
}
