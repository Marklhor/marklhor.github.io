import { diagnosisCopy as copy } from "../../domain/diagnosis.content";
import { computed } from "vue";
export function useDiagnosis(session) {
    const stage = computed(() => (session.s.field ? session.s.stage : session.s.step));
    const steps = computed(() => (session.progress() || session.s.done ? session.phases : copy.steps));
    const unlocked = computed(() => !session.challengeMode || session.s.log.length > 0);
    const diagnosis = computed(() => {
        const t = session.s.log.at(-1),
            base = session.results(-1),
            rows = t ? session.results(t.m) : base;
        const current = session.s.field && session.s.stage >= 2;
        const r = current ? session.report() : null;
        const statuses = rows.map((row) => (r ? r.lost.every((x) => x.i !== row.i) : row.ok));
        if (r) statuses.push(r.actual === session.missions[session.index].goal);
        const passed = statuses.filter(Boolean).length,
            failed = statuses.length - passed;
        const goal = session.s.won
            ? copy.badge +
              (session.challengeMode ? (session.s.help ? copy.guided : copy.autonomous) : copy.discovery)
            : session.s.field
              ? copy.constraint + base.length + copy.acquired
              : !t
                ? copy.repair + session.count(base) + copy.passing
                : copy.forecast;
        return {
            statuses,
            passed,
            failed,
            goal,
            title: current ? copy.challenge : t ? copy.trial : copy.start,
            summary: !t
                ? copy.baseline
                : current
                  ? base.length + copy.replay
                  : rows.filter((x) => x.fixed).length +
                    copy.fixed +
                    rows.filter((x) => x.reg).length +
                    copy.regressions,
        };
    });
    return {
        steps,
        stage,
        unlocked,
        diagnosis,
    };
}
