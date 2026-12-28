import { CASES } from "../../domain/inquiry";
export function createInquiry(session) {
    const auditRows = () => CASES[session.state.caseIndex];
    return {
        auditRows
    };
}
