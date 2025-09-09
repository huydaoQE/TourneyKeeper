import { z } from 'zod';
import { insertTournamentSchema, insertTeamSchema } from '@shared/schema';

// Wizard step validations
export const generalInfoSchema = insertTournamentSchema.pick({
  name: true,
  slogan: true,
  description: true,
  location: true,
  timezone: true,
  expectedParticipants: true
}).extend({
  name: z.string().min(3, "Tournament name must be at least 3 characters"),
  slogan: z.string().optional(),
  description: z.string().optional(),
  location: z.string().optional(),
  timezone: z.string().default("UTC"),
  expectedParticipants: z.number().min(2, "Must have at least 2 participants").max(1024, "Maximum 1024 participants").optional()
});

export const disciplineSchema = insertTournamentSchema.pick({
  disciplineId: true
}).extend({
  disciplineId: z.string().min(1, "Please select a discipline")
});

export const formatSchema = insertTournamentSchema.pick({
  formatType: true,
  settingsJson: true
}).extend({
  formatType: z.enum(['PLAYOFF', 'GROUP', 'SWISS'], {
    errorMap: () => ({ message: "Please select a tournament format" })
  }),
  settingsJson: z.object({
    bestOf: z.number().min(1).max(7).default(1),
    thirdPlace: z.boolean().default(false),
    groupSize: z.number().min(3).max(8).optional(),
    advanceCount: z.number().min(1).optional(),
    rounds: z.number().min(3).max(15).optional(),
    // Sport-specific settings
    playStyle: z.string().optional(), // e.g., "5v5", "7v7", "11v11" for Football
    roundTrip: z.boolean().default(false), // Whether teams play both home and away
    gameDuration: z.number().min(1).max(180).optional(), // Game duration in minutes
    overtimeEnabled: z.boolean().default(false) // Whether overtime is enabled
  }).default({})
});

export const schedulingSchema = insertTournamentSchema.pick({
  startsAt: true,
  regStart: true,
  regEnd: true,
  visibility: true,
  registrationMode: true
}).extend({
  startsAt: z.date().optional(),
  regStart: z.date().optional(),
  regEnd: z.date().optional(),
  visibility: z.enum(['PUBLIC', 'UNLISTED']).default('PUBLIC'),
  registrationMode: z.enum(['OPEN', 'INVITE_CODE']).default('OPEN')
});

export const teamCreationSchema = insertTeamSchema.extend({
  name: z.string().min(2, "Team name must be at least 2 characters").max(50, "Team name too long"),
  tag: z.string().min(2, "Team tag must be at least 2 characters").max(6, "Team tag too long").optional(),
  logoUrl: z.string().url("Invalid logo URL").optional()
});

export const matchScoreSchema = z.object({
  homeScore: z.number().min(0, "Score cannot be negative"),
  awayScore: z.number().min(0, "Score cannot be negative"),
  events: z.array(z.object({
    participantId: z.string().optional(),
    player: z.string().optional(),
    minute: z.number().min(0).optional(),
    kind: z.string().min(1, "Event type is required"),
    payloadJson: z.record(z.any()).optional()
  })).default([])
});

export const sponsorSchema = z.object({
  tier: z.enum(['Title', 'Gold', 'Silver', 'Bronze', 'Partner'], {
    errorMap: () => ({ message: "Please select a sponsor tier" })
  }),
  name: z.string().min(2, "Sponsor name must be at least 2 characters"),
  logoUrl: z.string().url("Invalid logo URL").optional(),
  link: z.string().url("Invalid sponsor link").optional()
});

export const landingPageSchema = z.object({
  hero: z.object({
    title: z.string().min(1, "Title is required"),
    subtitle: z.string().optional(),
    ctaLabel: z.string().default("Register Now"),
    ctaHref: z.string().optional()
  }),
  highlights: z.array(z.object({
    label: z.string(),
    value: z.string()
  })).default([]),
  timeline: z.array(z.object({
    title: z.string(),
    date: z.string()
  })).default([]),
  prizes: z.array(z.object({
    place: z.string(),
    reward: z.string()
  })).default([]),
  faq: z.array(z.object({
    q: z.string(),
    a: z.string()
  })).default([]),
  sponsors: z.array(z.object({
    name: z.string(),
    logoUrl: z.string().optional(),
    link: z.string().optional()
  })).default([])
});

export type GeneralInfoForm = z.infer<typeof generalInfoSchema>;
export type DisciplineForm = z.infer<typeof disciplineSchema>;
export type FormatForm = z.infer<typeof formatSchema>;
export type SchedulingForm = z.infer<typeof schedulingSchema>;
export type TeamCreationForm = z.infer<typeof teamCreationSchema>;
export type MatchScoreForm = z.infer<typeof matchScoreSchema>;
export type SponsorForm = z.infer<typeof sponsorSchema>;
export type LandingPageForm = z.infer<typeof landingPageSchema>;
