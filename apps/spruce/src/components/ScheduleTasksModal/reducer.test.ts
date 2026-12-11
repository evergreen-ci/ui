import { initialState, reducer } from "./reducer";

describe("reducer", () => {
  it("toggleTask does not mutate state, so a StrictMode double-invoke gives the same result", () => {
    const state = { ...initialState, selectedTasks: new Set<string>() };
    const action = { type: "toggleTask", taskId: "a" } as const;
    expect(reducer(state, action).selectedTasks.has("a")).toBe(true);
    expect(reducer(state, action).selectedTasks.has("a")).toBe(true);
    expect(state.selectedTasks.size).toBe(0);
  });
});
