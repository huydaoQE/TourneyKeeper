import type { Match, InsertMatch } from "@shared/schema";

export interface SchedulingOptions {
  startDate: Date;
  endDate?: Date;
  timeSlots: TimeSlot[];
  venues: string[];
  matchDuration: number; // in minutes
  breakBetweenMatches: number; // in minutes
  maxConcurrentMatches?: number;
}

export interface TimeSlot {
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  days: number[]; // 0 = Sunday, 1 = Monday, etc.
}

export interface ScheduledMatch {
  matchId: string;
  scheduledAt: Date;
  venue?: string;
  conflicts: string[];
}

export interface SchedulingResult {
  scheduledMatches: ScheduledMatch[];
  unscheduledMatches: string[];
  conflicts: SchedulingConflict[];
}

export interface SchedulingConflict {
  type: 'venue_overlap' | 'participant_overlap' | 'time_constraint';
  description: string;
  matches: string[];
}

export class SchedulingService {
  /**
   * Auto-schedule matches based on constraints
   */
  static scheduleMatches(
    matches: Match[],
    options: SchedulingOptions
  ): SchedulingResult {
    const result: SchedulingResult = {
      scheduledMatches: [],
      unscheduledMatches: [],
      conflicts: []
    };

    // Sort matches by priority (earlier rounds first, then by creation order)
    const sortedMatches = [...matches].sort((a, b) => {
      if (a.round !== b.round) return a.round - b.round;
      return a.id.localeCompare(b.id);
    });

    // Generate available time slots
    const availableSlots = this.generateTimeSlots(options);
    const venueSchedule = new Map<string, Date[]>();
    const participantSchedule = new Map<string, Date[]>();

    // Initialize venue schedules
    options.venues.forEach(venue => {
      venueSchedule.set(venue, []);
    });

    for (const match of sortedMatches) {
      const scheduling = this.findBestSlot(
        match,
        availableSlots,
        venueSchedule,
        participantSchedule,
        options
      );

      if (scheduling.scheduledAt) {
        result.scheduledMatches.push(scheduling);
        
        // Update schedules
        if (scheduling.venue) {
          const venueSlots = venueSchedule.get(scheduling.venue) || [];
          venueSlots.push(scheduling.scheduledAt);
          venueSchedule.set(scheduling.venue, venueSlots);
        }

        // Block participants for this time
        if (match.homeParticipantId) {
          const homeSlots = participantSchedule.get(match.homeParticipantId) || [];
          homeSlots.push(scheduling.scheduledAt);
          participantSchedule.set(match.homeParticipantId, homeSlots);
        }

        if (match.awayParticipantId) {
          const awaySlots = participantSchedule.get(match.awayParticipantId) || [];
          awaySlots.push(scheduling.scheduledAt);
          participantSchedule.set(match.awayParticipantId, awaySlots);
        }
      } else {
        result.unscheduledMatches.push(match.id);
        if (scheduling.conflicts.length > 0) {
          result.conflicts.push({
            type: 'time_constraint',
            description: `Could not schedule match: ${scheduling.conflicts.join(', ')}`,
            matches: [match.id]
          });
        }
      }
    }

    return result;
  }

  /**
   * Find the best available time slot for a match
   */
  private static findBestSlot(
    match: Match,
    availableSlots: Date[],
    venueSchedule: Map<string, Date[]>,
    participantSchedule: Map<string, Date[]>,
    options: SchedulingOptions
  ): ScheduledMatch {
    const conflicts: string[] = [];

    for (const slot of availableSlots) {
      // Check participant availability
      const homeConflicts = this.checkParticipantConflicts(
        match.homeParticipantId,
        slot,
        participantSchedule,
        options.matchDuration
      );

      const awayConflicts = this.checkParticipantConflicts(
        match.awayParticipantId,
        slot,
        participantSchedule,
        options.matchDuration
      );

      if (homeConflicts.length > 0 || awayConflicts.length > 0) {
        conflicts.push('Participant scheduling conflict');
        continue;
      }

      // Find available venue
      const availableVenue = this.findAvailableVenue(
        slot,
        venueSchedule,
        options
      );

      if (!availableVenue) {
        conflicts.push('No venue available');
        continue;
      }

      // Found a valid slot
      return {
        matchId: match.id,
        scheduledAt: slot,
        venue: availableVenue,
        conflicts: []
      };
    }

    // No valid slot found
    return {
      matchId: match.id,
      scheduledAt: null as any,
      venue: undefined,
      conflicts
    };
  }

  /**
   * Check if participant has scheduling conflicts
   */
  private static checkParticipantConflicts(
    participantId: string | null,
    proposedTime: Date,
    participantSchedule: Map<string, Date[]>,
    matchDuration: number
  ): string[] {
    if (!participantId) return [];

    const conflicts: string[] = [];
    const existingSlots = participantSchedule.get(participantId) || [];
    const proposedEnd = new Date(proposedTime.getTime() + matchDuration * 60000);

    for (const existingSlot of existingSlots) {
      const existingEnd = new Date(existingSlot.getTime() + matchDuration * 60000);

      // Check for overlap
      if (
        (proposedTime >= existingSlot && proposedTime < existingEnd) ||
        (proposedEnd > existingSlot && proposedEnd <= existingEnd) ||
        (proposedTime <= existingSlot && proposedEnd >= existingEnd)
      ) {
        conflicts.push(`Overlaps with existing match at ${existingSlot.toISOString()}`);
      }
    }

    return conflicts;
  }

  /**
   * Find an available venue for the given time slot
   */
  private static findAvailableVenue(
    proposedTime: Date,
    venueSchedule: Map<string, Date[]>,
    options: SchedulingOptions
  ): string | null {
    const proposedEnd = new Date(proposedTime.getTime() + options.matchDuration * 60000);

    for (const venue of options.venues) {
      const venueSlots = venueSchedule.get(venue) || [];
      let isAvailable = true;

      for (const existingSlot of venueSlots) {
        const existingEnd = new Date(existingSlot.getTime() + options.matchDuration * 60000);
        const breakEnd = new Date(existingEnd.getTime() + options.breakBetweenMatches * 60000);

        // Check for overlap including break time
        if (
          (proposedTime >= existingSlot && proposedTime < breakEnd) ||
          (proposedEnd > existingSlot && proposedEnd <= breakEnd) ||
          (proposedTime <= existingSlot && proposedEnd >= existingEnd)
        ) {
          isAvailable = false;
          break;
        }
      }

      if (isAvailable) return venue;
    }

    return null;
  }

  /**
   * Generate available time slots based on constraints
   */
  private static generateTimeSlots(options: SchedulingOptions): Date[] {
    const slots: Date[] = [];
    const current = new Date(options.startDate);
    const endDate = options.endDate || new Date(current.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days default

    while (current <= endDate) {
      for (const timeSlot of options.timeSlots) {
        const dayOfWeek = current.getDay();
        
        if (timeSlot.days.includes(dayOfWeek)) {
          const [startHour, startMinute] = timeSlot.startTime.split(':').map(Number);
          const [endHour, endMinute] = timeSlot.endTime.split(':').map(Number);

          let slotTime = new Date(current);
          slotTime.setHours(startHour, startMinute, 0, 0);

          const slotEnd = new Date(current);
          slotEnd.setHours(endHour, endMinute, 0, 0);

          // Generate slots within the time window
          while (slotTime < slotEnd) {
            const slotEndTime = new Date(slotTime.getTime() + options.matchDuration * 60000);
            
            if (slotEndTime <= slotEnd) {
              slots.push(new Date(slotTime));
            }

            // Move to next slot
            slotTime = new Date(slotTime.getTime() + (options.matchDuration + options.breakBetweenMatches) * 60000);
          }
        }
      }

      // Move to next day
      current.setDate(current.getDate() + 1);
    }

    return slots;
  }

  /**
   * Validate scheduling constraints
   */
  static validateSchedulingOptions(options: SchedulingOptions): string[] {
    const errors: string[] = [];

    if (options.venues.length === 0) {
      errors.push('At least one venue must be specified');
    }

    if (options.timeSlots.length === 0) {
      errors.push('At least one time slot must be specified');
    }

    if (options.matchDuration <= 0) {
      errors.push('Match duration must be positive');
    }

    if (options.breakBetweenMatches < 0) {
      errors.push('Break between matches cannot be negative');
    }

    // Validate time slots
    for (const slot of options.timeSlots) {
      const [startHour, startMinute] = slot.startTime.split(':').map(Number);
      const [endHour, endMinute] = slot.endTime.split(':').map(Number);

      if (startHour < 0 || startHour > 23 || startMinute < 0 || startMinute > 59) {
        errors.push(`Invalid start time: ${slot.startTime}`);
      }

      if (endHour < 0 || endHour > 23 || endMinute < 0 || endMinute > 59) {
        errors.push(`Invalid end time: ${slot.endTime}`);
      }

      const startTotal = startHour * 60 + startMinute;
      const endTotal = endHour * 60 + endMinute;

      if (startTotal >= endTotal) {
        errors.push(`Start time must be before end time: ${slot.startTime} - ${slot.endTime}`);
      }

      if (slot.days.some(day => day < 0 || day > 6)) {
        errors.push('Day of week must be between 0 (Sunday) and 6 (Saturday)');
      }
    }

    return errors;
  }

  /**
   * Get scheduling conflicts for existing matches
   */
  static detectConflicts(matches: Match[]): SchedulingConflict[] {
    const conflicts: SchedulingConflict[] = [];
    const venueMap = new Map<string, Match[]>();
    const participantMap = new Map<string, Match[]>();

    // Group matches by venue and participants
    for (const match of matches) {
      if (match.venue) {
        const venueMatches = venueMap.get(match.venue) || [];
        venueMatches.push(match);
        venueMap.set(match.venue, venueMatches);
      }

      if (match.homeParticipantId) {
        const homeMatches = participantMap.get(match.homeParticipantId) || [];
        homeMatches.push(match);
        participantMap.set(match.homeParticipantId, homeMatches);
      }

      if (match.awayParticipantId) {
        const awayMatches = participantMap.get(match.awayParticipantId) || [];
        awayMatches.push(match);
        participantMap.set(match.awayParticipantId, awayMatches);
      }
    }

    // Check venue conflicts
    for (const [venue, venueMatches] of venueMap) {
      for (let i = 0; i < venueMatches.length; i++) {
        for (let j = i + 1; j < venueMatches.length; j++) {
          const match1 = venueMatches[i];
          const match2 = venueMatches[j];

          if (match1.scheduledAt && match2.scheduledAt &&
              this.matchesOverlap(match1, match2)) {
            conflicts.push({
              type: 'venue_overlap',
              description: `Venue conflict at ${venue}`,
              matches: [match1.id, match2.id]
            });
          }
        }
      }
    }

    // Check participant conflicts
    for (const [participantId, participantMatches] of participantMap) {
      for (let i = 0; i < participantMatches.length; i++) {
        for (let j = i + 1; j < participantMatches.length; j++) {
          const match1 = participantMatches[i];
          const match2 = participantMatches[j];

          if (match1.scheduledAt && match2.scheduledAt &&
              this.matchesOverlap(match1, match2)) {
            conflicts.push({
              type: 'participant_overlap',
              description: `Participant scheduling conflict`,
              matches: [match1.id, match2.id]
            });
          }
        }
      }
    }

    return conflicts;
  }

  /**
   * Check if two matches overlap in time
   */
  private static matchesOverlap(match1: Match, match2: Match, duration = 120): boolean {
    if (!match1.scheduledAt || !match2.scheduledAt) return false;

    const match1End = new Date(match1.scheduledAt.getTime() + duration * 60000);
    const match2End = new Date(match2.scheduledAt.getTime() + duration * 60000);

    return (
      (match1.scheduledAt >= match2.scheduledAt && match1.scheduledAt < match2End) ||
      (match1End > match2.scheduledAt && match1End <= match2End) ||
      (match1.scheduledAt <= match2.scheduledAt && match1End >= match2End)
    );
  }

  /**
   * Suggest optimal scheduling options
   */
  static suggestSchedulingOptions(matches: Match[]): SchedulingOptions {
    const matchCount = matches.length;
    const roundCount = Math.max(...matches.map(m => m.round));

    // Suggest venues based on match count
    const venueCount = Math.min(Math.ceil(matchCount / 10), 5);
    const venues = Array.from({ length: venueCount }, (_, i) => `Court ${i + 1}`);

    // Suggest time slots based on round count
    const timeSlots: TimeSlot[] = [
      {
        startTime: "09:00",
        endTime: "18:00",
        days: [6, 0] // Weekend
      }
    ];

    // Add weekday slots if many matches
    if (matchCount > 20) {
      timeSlots.push({
        startTime: "18:00",
        endTime: "22:00",
        days: [1, 2, 3, 4, 5] // Weekdays
      });
    }

    return {
      startDate: new Date(),
      timeSlots,
      venues,
      matchDuration: 120, // 2 hours default
      breakBetweenMatches: 30, // 30 minutes break
      maxConcurrentMatches: venueCount
    };
  }
}
