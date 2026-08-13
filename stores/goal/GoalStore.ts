import { ReactStore } from "@base-ui/utils/store";
import type { InvestmentGoal } from "@/types/finance";

export interface GoalState {
  goals: InvestmentGoal[];
  activeGoalId: string | null;
  hydrated: boolean;
}

const selectors = {
  goals: (state: GoalState) => state.goals,
  hydrated: (state: GoalState) => state.hydrated,
  activeGoalId: (state: GoalState) => state.activeGoalId,
  activeGoal: (state: GoalState) =>
    state.goals.find((g) => g.id === state.activeGoalId) ?? state.goals[0],
  goalById: (state: GoalState, id: string) => state.goals.find((g) => g.id === id),
};

/** Owns the list of investment goals and which one is currently active. */
export class GoalStore extends ReactStore<
  Readonly<GoalState>,
  Record<string, never>,
  typeof selectors
> {
  constructor(initialState?: Partial<GoalState>) {
    super(createInitialState(initialState), {}, selectors);
  }

  addGoal(goal: InvestmentGoal) {
    this.update({
      goals: [...this.state.goals, goal],
      activeGoalId: this.state.activeGoalId ?? goal.id,
    });
  }

  updateGoal(id: string, patch: Partial<InvestmentGoal>) {
    this.set(
      "goals",
      this.state.goals.map((g) =>
        g.id === id ? { ...g, ...patch, updatedAt: new Date().toISOString() } : g,
      ),
    );
  }

  removeGoal(id: string) {
    const goals = this.state.goals.filter((g) => g.id !== id);
    this.update({
      goals,
      activeGoalId: this.state.activeGoalId === id ? (goals[0]?.id ?? null) : this.state.activeGoalId,
    });
  }

  setActiveGoal(id: string) {
    this.set("activeGoalId", id);
  }

  setGoals(goals: InvestmentGoal[]) {
    this.update({
      goals,
      activeGoalId: this.state.activeGoalId ?? goals[0]?.id ?? null,
    });
  }

  setHydrated(hydrated: boolean) {
    this.set("hydrated", hydrated);
  }
}

function createInitialState(initialState?: Partial<GoalState>): GoalState {
  const goals = initialState?.goals ?? [];
  return {
    goals,
    activeGoalId: initialState?.activeGoalId ?? goals[0]?.id ?? null,
    hydrated: Boolean(initialState?.hydrated ?? (initialState?.goals && initialState.goals.length > 0)),
    ...initialState,
  };
}
