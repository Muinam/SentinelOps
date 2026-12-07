// DecisionPanel.tsx
// Is file ka kaam: ruke hue incident par approve/reject ka faisla. Do qadam: pehle approver ka naam zaroori hai
// (faisla kisi ke naam ho), phir confirm dialog jo saaf batata hai ke kya hoga. Galti se ek click me restart nahi hota.

import { useState } from "react";
import { CheckCircle2, ShieldAlert, XCircle } from "lucide-react";
import { LIMITS, type Incident } from "../../api/types";
import { useDecision } from "../../hooks/queries";
import { explainDecisionError } from "../../lib/errors";
import { useSettings } from "../../settings/SettingsContext";
import { Button } from "../ui/Button";
import { Card, CardHeader } from "../ui/Card";
import { Field } from "../ui/Field";
import { Modal } from "../ui/Modal";
import { useToast } from "../ui/Toast";

type Kind = "approve" | "reject"; // Kaunsa faisla

export function DecisionPanel({ incident }: { incident: Incident }) {
  const toast = useToast();
  const { preferences, update } = useSettings(); // Pichla naam yaad rakhne ke liye
  const decision = useDecision(); // Mutation
  const [by, setBy] = useState(preferences.approverName); // Approver ka naam
  const [note, setNote] = useState(""); // Note
  const [confirm, setConfirm] = useState<Kind | null>(null); // Confirm dialog (kaunsa faisla)
  const [fieldError, setFieldError] = useState<string | null>(null); // Form ki ghalti
  const [serverError, setServerError] = useState<string | null>(null); // Server ki ghalti

  const container = incident.container_name ?? "the container"; // Dikhane ke liye naam

  // Pehla qadam: form check kar ke confirm dialog kholo
  function ask(kind: Kind) {
    const name = by.trim();
    if (!name) return setFieldError("Enter your name so the decision is attributed to you.");
    if (name.length > LIMITS.by) return setFieldError(`Use at most ${LIMITS.by} characters for the name.`);
    if (note.length > LIMITS.note) return setFieldError(`Use at most ${LIMITS.note} characters for the note.`);
    setFieldError(null);
    setServerError(null);
    setConfirm(kind);
  }

  // Doosra qadam: confirm hone par faisla bhejo
  function submit() {
    if (!confirm) return;
    const kind = confirm;
    decision.mutate(
      { id: incident.id, approve: kind === "approve", input: { by: by.trim(), note: note.trim() || undefined } },
      {
        onSuccess: () => {
          update({ approverName: by.trim() }); // Naam yaad rakho
          toast.push({
            tone: "success",
            title: kind === "approve" ? "Approval recorded" : "Rejection recorded",
            message: "The worker will pick this up on its next round.",
          });
          setConfirm(null);
          setNote("");
        },
        onError: (error) => {
          setServerError(explainDecisionError(error)); // English message
          setConfirm(null);
        },
      },
    );
  }

  return (
    <Card className="decision">
      <CardHeader title="Decision required" subtitle="The agent is paused until a person approves or rejects." />
      <div className="callout callout--warning">
        <ShieldAlert size={18} aria-hidden="true" />
        <span>
          Approving lets the worker restart <code>{container}</code> and then verify that it stays up. Review the diagnosis and the evidence first.
        </span>
      </div>

      <div className="form decision__form">
        <Field label="Your name" htmlFor="decision-by" error={fieldError} hint="Recorded with the decision.">
          <input
            id="decision-by"
            className="input"
            value={by}
            onChange={(event) => setBy(event.target.value)}
            autoComplete="name"
            aria-invalid={Boolean(fieldError)}
          />
        </Field>
        <Field label="Note (optional)" htmlFor="decision-note" hint={`Up to ${LIMITS.note} characters.`}>
          <textarea id="decision-note" className="input" rows={3} value={note} onChange={(event) => setNote(event.target.value)} />
        </Field>
        {serverError ? (
          <div className="callout callout--danger" role="alert">
            {serverError}
          </div>
        ) : null}
        <div className="decision__actions">
          <Button variant="primary" icon={<CheckCircle2 size={16} aria-hidden="true" />} onClick={() => ask("approve")}>
            Approve restart
          </Button>
          <Button variant="danger" icon={<XCircle size={16} aria-hidden="true" />} onClick={() => ask("reject")}>
            Reject
          </Button>
        </div>
      </div>

      {/* Confirm dialog */}
      <Modal
        open={confirm !== null}
        title={confirm === "approve" ? "Approve this restart?" : "Reject this incident?"}
        onClose={() => setConfirm(null)}
        footer={
          <>
            <Button onClick={() => setConfirm(null)}>Cancel</Button>
            <Button variant={confirm === "approve" ? "primary" : "danger"} loading={decision.isPending} onClick={submit}>
              {confirm === "approve" ? "Yes, approve" : "Yes, reject"}
            </Button>
          </>
        }
      >
        {confirm === "approve" ? (
          <p>
            On its next round the worker will restart <code>{container}</code> and check that it stays running. The decision is recorded as
            approved by <strong>{by.trim()}</strong>.
          </p>
        ) : (
          <p>
            The incident will move to <strong>needs review</strong> and no action will be taken on <code>{container}</code>. The decision is recorded as
            rejected by <strong>{by.trim()}</strong>.
          </p>
        )}
      </Modal>
    </Card>
  );
}
