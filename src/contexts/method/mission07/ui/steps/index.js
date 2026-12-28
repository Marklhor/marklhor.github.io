import NeedsStep from "./NeedsStep.vue";
import RiskStep from "./RiskStep.vue";
import RuleStep from "./RuleStep.vue";
import ChecksStep from "./ChecksStep.vue";
import AcceptanceStep from "./AcceptanceStep.vue";
import IncidentStep from "./IncidentStep.vue";
import MonitoringStep from "./MonitoringStep.vue";
import FinalBenchStep from "./FinalBenchStep.vue";

export const missionSteps = Object.freeze([
    NeedsStep, RiskStep, RuleStep, ChecksStep,
    AcceptanceStep, IncidentStep, MonitoringStep, FinalBenchStep
]);
