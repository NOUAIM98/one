import { afterEach, describe, expect, it, vi } from "vitest";
import { createActivity, createSession, createTimer, type DailySession } from "../src/lib/types";
import { calculateScore, rankActivities } from "../src/lib/scoring";
import { isValidSession, parseSession, loadSession, saveSession, STORAGE_KEY } from "../src/lib/storage";
import { normalizeTimer, pauseTimer, remainingSeconds, resetTimer, startTimer } from "../src/lib/timer";
import { applySessionUpdate } from "../src/lib/session";

function prepared(step: DailySession["step"] = "execution") {
  const s = createSession();
  s.objective = "Finish the project";
  s.activities.forEach((a, i) => { a.title = `Action ${i + 1}`; });
  s.selectedActivityId = s.activities[0].id;
  s.commitment = "Ship a working feature";
  s.definitionOfDone = "Feature passes acceptance checks";
  s.step = step;
  if (step === "completed") s.reflection = { outcome: "completed", evidence: "Feature shipped", lesson: "Test early" };
  return s;
}

describe("scoring", () => {
  it.each([[3,3,3,3,60], [5,5,4,5,95], [4,4,4,3,75], [2,3,5,4,70], [1,1,1,1,20], [5,5,5,5,100]])("scores %s/%s/%s/%s as %s", (alignment,impact,control,evidence,expected) => {
    expect(calculateScore({alignment,impact,control,evidence})).toBe(expected);
  });
  it("clamps finite out-of-range ratings and rejects nonfinite inputs", () => {
    expect(calculateScore({alignment: 0, impact: 6, control: 3, evidence: 3})).toBe(60);
    for (const alignment of [NaN, Infinity, undefined]) expect(() => calculateScore({alignment, impact:3, control:3, evidence:3})).toThrow(RangeError);
  });
  it("ranks descending, preserves tie order and source data", () => {
    const a = createActivity(), b = createActivity(), c = createActivity();
    b.criteria.alignment = 5;
    const source = [a,b,c]; const before = structuredClone(source);
    expect(rankActivities(source).map(a => a.id)).toEqual([b.id,a.id,c.id]);
    expect(source).toEqual(before);
  });
});

describe("initialization", () => {
  it("creates fresh sessions, activities and defaults", () => {
    const a = createSession(), b = createSession();
    expect(a.id).not.toBe(b.id);
    expect(a.activities[0].id).not.toBe(a.activities[1].id);
    expect(a.step).toBe("direction"); expect(a.activities).toHaveLength(2);
    expect(a.activities.every(a => a.title === "" && calculateScore(a.criteria) === 60)).toBe(true);
    expect(a.timer).toEqual({ duration:25, remaining:1500, deadline:null });
    expect(a.reflection).toBeNull(); expect(a.selectedActivityId).toBeNull();
    expect(a.objective + a.commitment + a.definitionOfDone).toBe("");
  });
});

describe("storage", () => {
  afterEach(() => vi.unstubAllGlobals());
  it.each(["direction", "decision", "execution", "reflection", "completed"] as const)("accepts valid %s", step => {
    const s = step === "direction" ? createSession() : prepared(step);
    if (step === "reflection") s.reflection = { outcome:null, evidence:"Draft", lesson:"" };
    expect(isValidSession(s)).toBe(true);
    expect(parseSession(JSON.stringify(s))).toEqual(s);
  });
  it("preserves the existing v1 format and explicit older outcomes", () => {
    const s = prepared("completed");
    const getItem = vi.fn(() => JSON.stringify(s)); const setItem = vi.fn();
    vi.stubGlobal("localStorage", {getItem,setItem});
    expect(loadSession()).toEqual(s); expect(getItem).toHaveBeenCalledWith("one-session-v1");
    saveSession(s); expect(setItem).toHaveBeenCalledWith(STORAGE_KEY, JSON.stringify(s));
  });
  it.each([null, [], {}, 0, "", {step:"direction"}])("rejects incomplete root data %j", value => {
    expect(isValidSession(value)).toBe(false);
    expect(() => parseSession(JSON.stringify(value))).toThrow();
  });
  it("returns null for absent data", () => {
    vi.stubGlobal("localStorage", {getItem: () => null}); expect(loadSession()).toBeNull();
  });
  it("reports bad JSON and blocked reads and writes without deleting anything", () => {
    expect(() => parseSession("{broken")).toThrow();
    const removeItem = vi.fn();
    vi.stubGlobal("localStorage", {getItem: () => {throw new Error("blocked");}, setItem: () => {throw new Error("full");}, removeItem});
    expect(() => loadSession()).toThrow("blocked"); expect(() => saveSession(createSession())).toThrow("full");
    expect(removeItem).not.toHaveBeenCalled();
  });
  const invalid: [string, (s: DailySession) => void][] = [
    ["step", s => { s.step = "invalid" as DailySession["step"]; }],
    ["rating", s => { s.activities[0].criteria.impact = 6; }],
    ["fractional rating", s => { s.activities[0].criteria.impact = 2.5; }],
    ["duplicate IDs", s => { s.activities[1].id = s.activities[0].id; }],
    ["empty ID", s => { s.activities[0].id = ""; }],
    ["missing selected action", s => { s.selectedActivityId = "missing"; }],
    ["null selection", s => { s.selectedActivityId = null; }],
    ["duration", s => { s.timer.duration = 20; }],
    ["negative remaining", s => { s.timer.remaining = -1; }],
    ["excess remaining", s => { s.timer.remaining = 1501; }],
    ["fractional remaining", s => { s.timer.remaining = 0.5; }],
    ["deadline", s => { s.timer.deadline = -1; }],
    ["nonfinite deadline", s => { s.timer.deadline = Infinity; }],
    ["missing outcome", s => { s.step = "completed"; s.reflection = {outcome:null,evidence:"Proof",lesson:"Learn"}; }],
    ["blank evidence", s => { s.step = "completed"; s.reflection = {outcome:"partial",evidence:"  ",lesson:"Learn"}; }],
    ["blank action", s => { s.activities[0].title = "  "; }],
    ["date", s => { s.date = "yesterday"; }],
  ];
  it.each(invalid)("rejects invalid %s", (_, mutate) => {
    const s = prepared(); mutate(s); expect(isValidSession(s)).toBe(false);
  });
});

describe("timer", () => {
  const now = 1000000;
  it("starts using an absolute deadline", () => {
    expect(startTimer(createTimer(15),now)).toEqual({duration:15,remaining:900,deadline:now+900000});
  });
  it("pauses and resumes with exact remaining seconds", () => {
    const paused = pauseTimer(startTimer(createTimer(),now), now+3250);
    expect(paused).toEqual({duration:25,remaining:1497,deadline:null});
    expect(startTimer(paused,now+10000).deadline).toBe(now+1507000);
  });
  it("restores running and paused timers without decrement writes", () => {
    const running = startTimer(createTimer(),now);
    expect(remainingSeconds(running,now+600000)).toBe(900);
    expect(normalizeTimer(running,now+600000)).toBe(running);
    const paused = pauseTimer(running,now+600000);
    expect(remainingSeconds(paused,now+900000)).toBe(900);
  });
  it("normalizes live and restored expiration and never becomes negative", () => {
    const running = startTimer(createTimer(),now);
    for (const t of [now+1500000,now+9000000]) {
      expect(remainingSeconds(running,t)).toBe(0);
      expect(normalizeTimer(running,t)).toEqual({duration:25,remaining:0,deadline:null});
      expect(pauseTimer(running,t).remaining).toBe(0);
    }
  });
  it("resets and restarts expired timers", () => {
    const expired = {duration:45,remaining:0,deadline:null};
    expect(resetTimer(expired)).toEqual(createTimer(45));
    expect(startTimer(expired,now).deadline).toBe(now+2700000);
  });
});

describe("session updates", () => {
  it("preserves downstream data on unchanged Direction navigation", () => {
    const s = prepared("completed"); s.step = "direction";
    expect(applySessionUpdate(s,{step:"decision"},0)).toEqual({...s,step:"decision"});
  });
  it("clears stale choices when selected action is edited or removed", () => {
    const s = prepared();
    for (const activities of [s.activities.map((a,i) => i === 0 ? {...a,title:"Different"} : a), [s.activities[1],createActivity()]]) {
      const next = applySessionUpdate(s,{activities},0);
      expect(next.selectedActivityId).toBeNull(); expect(next.commitment).toBe(""); expect(next.timer).toEqual(createTimer());
    }
  });
  it("preserves selection when another action or ratings change", () => {
    const s = prepared(); const activities = structuredClone(s.activities);
    activities[1].title = "Other"; activities[0].criteria.impact = 5;
    expect(applySessionUpdate(s,{activities},0).selectedActivityId).toBe(s.selectedActivityId);
  });
  it("invalidates timer and reflection on commitment and objective changes", () => {
    const s = prepared("completed"); s.timer = startTimer(s.timer,1000);
    for (const updates of [{commitment:"New"},{definitionOfDone:"New"},{objective:"New"}]) {
      const next = applySessionUpdate(s,updates,2000);
      expect(next.timer).toEqual(createTimer()); expect(next.reflection).toBeNull();
    }
  });
});
