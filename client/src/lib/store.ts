import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { InsertTournament } from '@shared/schema';

interface WizardState {
  currentStep: number;
  tournamentData: Partial<InsertTournament> & { id?: string };
  isValid: boolean;
  errors: Record<string, string>;
}

interface WizardActions {
  setStep: (step: number) => void;
  updateTournament: (data: Partial<InsertTournament> & { id?: string }) => void;
  setValid: (valid: boolean) => void;
  setErrors: (errors: Record<string, string>) => void;
  reset: () => void;
  nextStep: () => void;
  prevStep: () => void;
}

type WizardStore = WizardState & WizardActions;

const initialState: WizardState = {
  currentStep: 0,
  tournamentData: {
    status: 'DRAFT',
    visibility: 'PUBLIC',
    registrationMode: 'OPEN',
    timezone: 'UTC',
    settingsJson: {},
    organizerId: "temp-organizer-id" // TODO: Replace with actual user ID
  },
  isValid: false,
  errors: {}
};

export const useWizardStore = create<WizardStore>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      setStep: (step: number) => {
        set({ currentStep: Math.max(0, Math.min(7, step)) });
      },
      
      updateTournament: (data: Partial<InsertTournament> & { id?: string }) => {
        set(state => ({
          tournamentData: { ...state.tournamentData, ...data }
        }));
      },
      
      setValid: (valid: boolean) => {
        set({ isValid: valid });
      },
      
      setErrors: (errors: Record<string, string>) => {
        set({ errors });
      },
      
      reset: () => {
        set(initialState);
      },
      
      nextStep: () => {
        const { currentStep } = get();
        set({ currentStep: Math.min(7, currentStep + 1) });
      },
      
      prevStep: () => {
        const { currentStep } = get();
        set({ currentStep: Math.max(0, currentStep - 1) });
      }
    }),
    {
      name: 'tournament-wizard',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        currentStep: state.currentStep,
        tournamentData: state.tournamentData
      })
    }
  )
);

interface TournamentDetailState {
  selectedView: 'overview' | 'bracket' | 'teams' | 'schedule' | 'rules';
  showScoreModal: boolean;
  selectedMatch: string | null;
}

interface TournamentDetailActions {
  setView: (view: TournamentDetailState['selectedView']) => void;
  setShowScoreModal: (show: boolean) => void;
  setSelectedMatch: (matchId: string | null) => void;
}

type TournamentDetailStore = TournamentDetailState & TournamentDetailActions;

export const useTournamentDetailStore = create<TournamentDetailStore>((set) => ({
  selectedView: 'overview',
  showScoreModal: false,
  selectedMatch: null,
  
  setView: (view) => set({ selectedView: view }),
  setShowScoreModal: (show) => set({ showScoreModal: show }),
  setSelectedMatch: (matchId) => set({ selectedMatch: matchId })
}));

interface OrganizerConsoleState {
  activeTab: 'setup' | 'participants' | 'seeding' | 'schedule' | 'matches' | 'content' | 'analytics';
  showAddTeamModal: boolean;
  showScoreModal: boolean;
  selectedMatch: string | null;
}

interface OrganizerConsoleActions {
  setActiveTab: (tab: OrganizerConsoleState['activeTab']) => void;
  setShowAddTeamModal: (show: boolean) => void;
  setShowScoreModal: (show: boolean) => void;
  setSelectedMatch: (matchId: string | null) => void;
}

type OrganizerConsoleStore = OrganizerConsoleState & OrganizerConsoleActions;

export const useOrganizerConsoleStore = create<OrganizerConsoleStore>((set) => ({
  activeTab: 'setup',
  showAddTeamModal: false,
  showScoreModal: false,
  selectedMatch: null,
  
  setActiveTab: (tab) => set({ activeTab: tab }),
  setShowAddTeamModal: (show) => set({ showAddTeamModal: show }),
  setShowScoreModal: (show) => set({ showScoreModal: show }),
  setSelectedMatch: (matchId) => set({ selectedMatch: matchId })
}));
