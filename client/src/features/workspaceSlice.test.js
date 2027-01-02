import reducer, {
  addProject,
  addTask,
  deleteProject,
  deleteTask,
  fetchWorkspaces,
  setCurrentWorkspace,
  updateTask,
} from "./workspaceSlice";

const makeWorkspaces = () => [
  {
    id: "ws1",
    name: "Workspace 1",
    projects: [
      {
        id: "p1",
        tasks: [
          { id: "t1", projectId: "p1", title: "Task 1" },
          { id: "t2", projectId: "p1", title: "Task 2" },
        ],
      },
      {
        id: "p2",
        tasks: [{ id: "t3", projectId: "p2", title: "Task 3" }],
      },
    ],
  },
  { id: "ws2", name: "Workspace 2", projects: [] },
];

const makeState = () => {
  const workspaces = makeWorkspaces();
  return {
    workspaces,
    currentWorkspace: structuredClone(workspaces[0]),
    loading: false,
  };
};

const taskIds = (workspace, projectId) =>
  workspace.projects.find((p) => p.id === projectId).tasks.map((t) => t.id);

beforeEach(() => {
  localStorage.clear();
});

describe("workspaceSlice", () => {
  it("returns the initial state", () => {
    expect(reducer(undefined, { type: "@@INIT" })).toEqual({
      workspaces: [],
      currentWorkspace: null,
      loading: false,
    });
  });

  it("setCurrentWorkspace selects the workspace and remembers it", () => {
    const state = reducer(makeState(), setCurrentWorkspace("ws2"));
    expect(state.currentWorkspace.id).toBe("ws2");
    expect(localStorage.getItem("currentWorkspaceId")).toBe("ws2");
  });

  it("addProject adds the project to the current workspace", () => {
    const project = { id: "p3", tasks: [] };
    const state = reducer(makeState(), addProject(project));
    expect(state.currentWorkspace.projects.map((p) => p.id)).toContain("p3");
    expect(state.workspaces[0].projects.map((p) => p.id)).toContain("p3");
    expect(state.workspaces[1].projects).toHaveLength(0);
  });

  it("deleteProject removes the project and its tasks everywhere", () => {
    const state = reducer(makeState(), deleteProject("p1"));
    expect(state.currentWorkspace.projects.map((p) => p.id)).toEqual(["p2"]);
    expect(state.workspaces[0].projects.map((p) => p.id)).toEqual(["p2"]);
    expect(state.workspaces[1].projects).toHaveLength(0);
  });

  it("addTask adds the task to its project", () => {
    const task = { id: "t4", projectId: "p2", title: "Task 4" };
    const state = reducer(makeState(), addTask(task));
    expect(taskIds(state.currentWorkspace, "p2")).toEqual(["t3", "t4"]);
    expect(taskIds(state.workspaces[0], "p2")).toEqual(["t3", "t4"]);
  });

  it("updateTask replaces the task in both lists", () => {
    const task = { id: "t1", projectId: "p1", title: "Renamed" };
    const state = reducer(makeState(), updateTask(task));
    expect(state.currentWorkspace.projects[0].tasks[0].title).toBe("Renamed");
    expect(state.workspaces[0].projects[0].tasks[0].title).toBe("Renamed");
  });

  it("deleteTask removes the ids from the current workspace and the workspaces list", () => {
    const state = reducer(makeState(), deleteTask(["t1", "t3"]));
    expect(taskIds(state.currentWorkspace, "p1")).toEqual(["t2"]);
    expect(taskIds(state.currentWorkspace, "p2")).toEqual([]);
    expect(taskIds(state.workspaces[0], "p1")).toEqual(["t2"]);
    expect(taskIds(state.workspaces[0], "p2")).toEqual([]);
  });

  describe("fetchWorkspaces", () => {
    it("sets loading while pending", () => {
      const state = reducer(makeState(), { type: fetchWorkspaces.pending.type });
      expect(state.loading).toBe(true);
    });

    it("selects the workspace saved in localStorage", () => {
      localStorage.setItem("currentWorkspaceId", "ws2");
      const state = reducer(
        { workspaces: [], currentWorkspace: null, loading: true },
        { type: fetchWorkspaces.fulfilled.type, payload: makeWorkspaces() },
      );
      expect(state.loading).toBe(false);
      expect(state.currentWorkspace.id).toBe("ws2");
    });

    it("falls back to the first workspace when the saved one is gone", () => {
      localStorage.setItem("currentWorkspaceId", "missing");
      const state = reducer(
        { workspaces: [], currentWorkspace: null, loading: true },
        { type: fetchWorkspaces.fulfilled.type, payload: makeWorkspaces() },
      );
      expect(state.currentWorkspace.id).toBe("ws1");
    });

    it("clears loading when rejected", () => {
      const state = reducer(
        { ...makeState(), loading: true },
        { type: fetchWorkspaces.rejected.type },
      );
      expect(state.loading).toBe(false);
    });
  });
});
