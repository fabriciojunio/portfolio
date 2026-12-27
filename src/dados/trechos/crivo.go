// Decide aplica as regras na ordem: o primeiro motivo que se aplica vence.
func Decide(f finding.Finding, epss map[string]float64, kev map[string]bool, now time.Time) Triage {
	t := Triage{Finding: f}
	for _, cve := range f.CVEs() {
		t.EPSS = max(t.EPSS, epss[cve])
		t.KEV = t.KEV || kev[cve]
	}
	switch {
	case t.KEV:
		t.Level, t.Reason = P1, "explorada de verdade (catálogo KEV da CISA)"
	case f.Severity == finding.SeverityCritical:
		t.Level, t.Reason = P1, "severidade crítica"
	case t.EPSS >= epssUrgent:
		t.Level, t.Reason = P1, fmt.Sprintf("EPSS %.0f%%: exploração provável", t.EPSS*100)
	case f.Severity == finding.SeverityHigh:
		t.Level, t.Reason = P2, "severidade alta"
	case t.EPSS >= epssHigh:
		t.Level, t.Reason = P2, fmt.Sprintf("EPSS %.0f%%, acima da média", t.EPSS*100)
	case f.Severity == finding.SeverityMedium:
		t.Level, t.Reason = P3, "severidade média"
	default:
		t.Level, t.Reason = P4, "severidade baixa ou não informada"
	}
	t.Due = now.Add(SLA[t.Level])
	return t
}
