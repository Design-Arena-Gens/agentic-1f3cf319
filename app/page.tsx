"use client";

import { useEffect, useMemo, useState } from "react";

type WorkoutIntensity = "Low" | "Moderate" | "High";

type WorkoutSession = {
  id: string;
  name: string;
  focus: "Strength" | "Cardio" | "Mobility" | "Recovery" | "Hybrid";
  duration: number;
  intensity: WorkoutIntensity;
  completed: boolean;
  notes?: string;
};

type DayPlan = {
  day: string;
  focus: string;
  sessions: WorkoutSession[];
};

type WeeklyPlan = DayPlan[];

const defaultPlan: WeeklyPlan = [
  {
    day: "Monday",
    focus: "Lower Body Strength",
    sessions: [
      {
        id: "mon-1",
        name: "Heavy Squat & Deadlift",
        focus: "Strength",
        duration: 60,
        intensity: "High",
        completed: false,
        notes: "Warm-up and finish with core stability work."
      }
    ]
  },
  {
    day: "Tuesday",
    focus: "Conditioning",
    sessions: [
      {
        id: "tue-1",
        name: "Interval Run",
        focus: "Cardio",
        duration: 35,
        intensity: "Moderate",
        completed: false,
        notes: "5x4' hard, 2' easy jog recoveries."
      }
    ]
  },
  {
    day: "Wednesday",
    focus: "Upper Body Strength",
    sessions: [
      {
        id: "wed-1",
        name: "Push & Pull Supersets",
        focus: "Strength",
        duration: 55,
        intensity: "Moderate",
        completed: false
      }
    ]
  },
  {
    day: "Thursday",
    focus: "Mobility & Recovery",
    sessions: [
      {
        id: "thu-1",
        name: "Mobility Flow",
        focus: "Mobility",
        duration: 30,
        intensity: "Low",
        completed: false,
        notes: "Emphasis on hips, thoracic spine, ankles."
      }
    ]
  },
  {
    day: "Friday",
    focus: "Total Body Power",
    sessions: [
      {
        id: "fri-1",
        name: "Olympic Lift Complex",
        focus: "Hybrid",
        duration: 45,
        intensity: "High",
        completed: false
      }
    ]
  },
  {
    day: "Saturday",
    focus: "Endurance",
    sessions: [
      {
        id: "sat-1",
        name: "Long Ride",
        focus: "Cardio",
        duration: 90,
        intensity: "Moderate",
        completed: false
      }
    ]
  },
  {
    day: "Sunday",
    focus: "Active Recovery",
    sessions: [
      {
        id: "sun-1",
        name: "Yoga + Walk",
        focus: "Recovery",
        duration: 40,
        intensity: "Low",
        completed: false
      }
    ]
  }
];

const focusPalette: Record<string, string> = {
  Strength: "bg-rose-500/20 text-rose-200 border border-rose-400/40",
  Cardio: "bg-sky-500/20 text-sky-100 border border-sky-400/40",
  Mobility: "bg-emerald-500/20 text-emerald-100 border border-emerald-400/40",
  Recovery: "bg-amber-500/20 text-amber-100 border border-amber-400/40",
  Hybrid: "bg-purple-500/20 text-purple-100 border border-purple-400/40"
};

const intensityBadges: Record<WorkoutIntensity, string> = {
  Low: "bg-emerald-950 text-emerald-200 border border-emerald-400/40",
  Moderate: "bg-sky-950 text-sky-200 border border-sky-400/40",
  High: "bg-rose-950 text-rose-200 border border-rose-400/40"
};

function createId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 11)}`;
}

function useLocalStoragePlan(key: string, initial: WeeklyPlan) {
  const [plan, setPlan] = useState<WeeklyPlan>(initial);

  useEffect(() => {
    const stored = window.localStorage.getItem(key);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as WeeklyPlan;
        setPlan(parsed);
      } catch {
        setPlan(initial);
      }
    }
  }, [key, initial]);

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(plan));
  }, [key, plan]);

  return [plan, setPlan] as const;
}

type SessionFormState = {
  name: string;
  focus: WorkoutSession["focus"];
  duration: string;
  intensity: WorkoutIntensity;
  notes: string;
};

function SessionForm({
  onSubmit,
  onCancel,
  initialFocus
}: {
  onSubmit: (session: WorkoutSession) => void;
  onCancel: () => void;
  initialFocus: WorkoutSession["focus"];
}) {
  const [form, setForm] = useState<SessionFormState>({
    name: "",
    focus: initialFocus,
    duration: "45",
    intensity: "Moderate",
    notes: ""
  });

  const submit = () => {
    if (!form.name.trim()) return;
    const duration = Math.max(10, Math.min(180, Number(form.duration)));
    onSubmit({
      id: createId("session"),
      name: form.name.trim(),
      focus: form.focus,
      duration,
      intensity: form.intensity,
      completed: false,
      notes: form.notes.trim() || undefined
    });
  };

  return (
    <div className="mt-3 rounded-2xl border border-slate-700 bg-slate-900/90 p-4 shadow-lg shadow-slate-950/50">
      <div className="grid gap-3">
        <label className="grid gap-1 text-sm text-slate-300">
          <span>Name</span>
          <input
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-600/40"
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="e.g. Tempo Run"
          />
        </label>
        <label className="grid gap-1 text-sm text-slate-300">
          <span>Focus</span>
          <select
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-600/40"
            value={form.focus}
            onChange={(event) => setForm((prev) => ({ ...prev, focus: event.target.value as WorkoutSession["focus"] }))}
          >
            <option>Strength</option>
            <option>Cardio</option>
            <option>Mobility</option>
            <option>Recovery</option>
            <option>Hybrid</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm text-slate-300">
          <span>Duration (minutes)</span>
          <input
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-600/40"
            value={form.duration}
            onChange={(event) => setForm((prev) => ({ ...prev, duration: event.target.value }))}
            type="number"
            min={10}
            max={180}
            step={5}
          />
        </label>
        <label className="grid gap-1 text-sm text-slate-300">
          <span>Intensity</span>
          <div className="grid grid-cols-3 gap-2">
            {(["Low", "Moderate", "High"] as WorkoutIntensity[]).map((level) => {
              const active = form.intensity === level;
              return (
                <button
                  key={level}
                  onClick={() => setForm((prev) => ({ ...prev, intensity: level }))}
                  className={`rounded-xl px-3 py-2 text-sm font-medium transition ${
                    active ? "bg-sky-500 text-slate-950 shadow-lg shadow-sky-900/60" : "bg-slate-900 text-slate-200 hover:bg-slate-800"
                  }`}
                  type="button"
                >
                  {level}
                </button>
              );
            })}
          </div>
        </label>
        <label className="grid gap-1 text-sm text-slate-300">
          <span>Notes (optional)</span>
          <textarea
            className="h-20 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-600/40"
            value={form.notes}
            onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
            placeholder="Key coaching cues, equipment needed…"
          />
        </label>
      </div>
      <div className="mt-4 flex gap-2">
        <button
          onClick={submit}
          type="button"
          className="flex-1 rounded-xl bg-sky-500 px-3 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-900/60 transition hover:bg-sky-400"
        >
          Save Session
        </button>
        <button
          onClick={onCancel}
          type="button"
          className="rounded-xl border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-slate-800"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function DayColumn({
  plan,
  updateDay
}: {
  plan: DayPlan;
  updateDay: (updater: (day: DayPlan) => DayPlan) => void;
}) {
  const [showForm, setShowForm] = useState(false);

  const toggleCompleted = (sessionId: string) => {
    updateDay((current) => ({
      ...current,
      sessions: current.sessions.map((session) =>
        session.id === sessionId ? { ...session, completed: !session.completed } : session
      )
    }));
  };

  const removeSession = (sessionId: string) => {
    updateDay((current) => ({
      ...current,
      sessions: current.sessions.filter((session) => session.id !== sessionId)
    }));
  };

  const addSession = (session: WorkoutSession) => {
    updateDay((current) => ({
      ...current,
      sessions: [...current.sessions, session]
    }));
    setShowForm(false);
  };

  return (
    <section className="rounded-3xl border border-slate-800 bg-slate-900/60 p-4 backdrop-blur-md shadow-lg shadow-slate-950/40">
      <header className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-slate-400">{plan.day}</p>
          <h2 className="text-lg font-semibold text-slate-100">{plan.focus}</h2>
        </div>
        <button
          onClick={() => setShowForm((value) => !value)}
          className="rounded-full border border-sky-500/60 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-sky-300 transition hover:bg-sky-500/20"
          type="button"
        >
          {showForm ? "Close" : "Add"}
        </button>
      </header>

      <div className="grid gap-3">
        {plan.sessions.map((session) => (
          <article
            key={session.id}
            className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3 transition hover:border-slate-700"
          >
            <header className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-1">
                <h3 className={`text-base font-semibold leading-tight ${session.completed ? "line-through text-slate-500" : "text-slate-100"}`}>
                  {session.name}
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className={`rounded-full px-2 py-0.5 ${focusPalette[session.focus]}`}>{session.focus}</span>
                  <span className={`rounded-full px-2 py-0.5 ${intensityBadges[session.intensity]}`}>{session.intensity}</span>
                  <span className="rounded-full border border-slate-700 px-2 py-0.5 text-slate-300">
                    {session.duration} min
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => toggleCompleted(session.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    session.completed
                      ? "bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-900/60"
                      : "border border-emerald-500/60 text-emerald-200 hover:bg-emerald-500/20"
                  }`}
                  type="button"
                >
                  {session.completed ? "Done" : "Mark Done"}
                </button>
                <button
                  onClick={() => removeSession(session.id)}
                  className="rounded-full border border-slate-700 px-3 py-1 text-xs font-semibold text-slate-400 transition hover:bg-slate-800"
                  type="button"
                >
                  Remove
                </button>
              </div>
            </header>
            {session.notes && <p className="mt-2 text-sm text-slate-300">{session.notes}</p>}
          </article>
        ))}
      </div>

      {showForm && <SessionForm initialFocus={plan.sessions.at(-1)?.focus ?? "Strength"} onSubmit={addSession} onCancel={() => setShowForm(false)} />}
    </section>
  );
}

export default function Page() {
  const [plan, setPlan] = useLocalStoragePlan("mobile-workout-plan", defaultPlan);
  const [weeklyFocus, setWeeklyFocus] = useState("Build strength, maintain conditioning, recover smart.");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const storedFocus = window.localStorage.getItem("weekly-focus");
    const storedNotes = window.localStorage.getItem("weekly-notes");
    if (storedFocus) {
      setWeeklyFocus(storedFocus);
    }
    if (storedNotes) {
      setNotes(storedNotes);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem("weekly-focus", weeklyFocus);
  }, [weeklyFocus]);

  useEffect(() => {
    window.localStorage.setItem("weekly-notes", notes);
  }, [notes]);

  const stats = useMemo(() => {
    const sessions = plan.flatMap((day) => day.sessions);
    const completed = sessions.filter((session) => session.completed).length;
    const totalDuration = sessions.reduce((sum, session) => sum + session.duration, 0);
    const completeDuration = sessions.filter((session) => session.completed).reduce((sum, session) => sum + session.duration, 0);
    return {
      totalSessions: sessions.length,
      completedSessions: completed,
      totalDuration,
      completeDuration
    };
  }, [plan]);

  return (
    <main className="flex flex-1 flex-col gap-6 pb-12">
      <header className="sticky top-0 z-20 -mx-4 bg-gradient-to-b from-slate-950 via-slate-950/95 to-transparent px-4 py-4 backdrop-blur">
        <h1 className="text-3xl font-bold text-slate-100">Weekly Workout Planner</h1>
        <p className="mt-2 text-sm text-slate-400">
          Dial in your training week, adapt sessions on the fly, and stay accountable wherever you are.
        </p>
        <div className="mt-4 grid gap-3 rounded-3xl border border-slate-800 bg-slate-900/70 p-4 shadow-lg shadow-slate-950/40">
          <label className="grid gap-2 text-sm text-slate-300">
            <span className="text-xs uppercase tracking-[0.35em] text-slate-500">Weekly Focus</span>
            <textarea
              className="h-20 rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-600/40"
              value={weeklyFocus}
              onChange={(event) => setWeeklyFocus(event.target.value)}
            />
          </label>
          <label className="grid gap-2 text-sm text-slate-300">
            <span className="text-xs uppercase tracking-[0.35em] text-slate-500">Notes & Wins</span>
            <textarea
              className="h-24 rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-600/40"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Fuel plan tweaks, recovery cues, mindsets..."
            />
          </label>
        </div>
      </header>

      <section className="grid gap-4 rounded-3xl border border-slate-800 bg-slate-900/60 p-4 shadow-lg shadow-slate-950/40">
        <div className="grid grid-cols-2 gap-3 text-sm text-slate-300 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
            <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Planned Sessions</p>
            <p className="mt-1 text-2xl font-semibold text-slate-100">{stats.totalSessions}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
            <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Completed</p>
            <p className="mt-1 text-2xl font-semibold text-emerald-300">{stats.completedSessions}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
            <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Planned Minutes</p>
            <p className="mt-1 text-2xl font-semibold text-slate-100">{stats.totalDuration}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
            <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Completed Minutes</p>
            <p className="mt-1 text-2xl font-semibold text-emerald-300">{stats.completeDuration}</p>
          </div>
        </div>
        <p className="text-xs text-slate-500">
          Tip: Tap into each day to tailor sessions, capture notes, and mark accomplishments. Data saves locally so you can iterate weekly.
        </p>
      </section>

      <div className="grid gap-4">
        {plan.map((dayPlan, index) => (
          <DayColumn
            key={dayPlan.day}
            plan={dayPlan}
            updateDay={(updater) => {
              setPlan((current) => {
                const next = [...current];
                next[index] = updater(next[index]);
                return next;
              });
            }}
          />
        ))}
      </div>
    </main>
  );
}
