// NewIncidentDialog.tsx
// Is file ka kaam: haath se naya incident queue me daalna (POST /incidents). Form backend ke wahi rules check karta hai
// (container ka naam Docker ke legal naam jaisa, error kam az kam 5 characters), taake galat input server tak jaye hi nahi.

import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { CONTAINER_NAME_PATTERN, LIMITS } from "../../api/types";
import { useCreateIncident } from "../../hooks/queries";
import { explainCreateError } from "../../lib/errors";
import { useToast } from "../ui/Toast";
import { Button } from "../ui/Button";
import { Field } from "../ui/Field";
import { Modal } from "../ui/Modal";

export interface NewIncidentValues {
  container: string;
  message: string;
}

// Form ki ghaltiyan (khali object = sab theek). Alag function taake test ho sake.
export function validateNewIncident(values: NewIncidentValues): Partial<Record<keyof NewIncidentValues, string>> {
  const errors: Partial<Record<keyof NewIncidentValues, string>> = {};
  const container = values.container.trim();
  const message = values.message.trim();
  if (!container) errors.container = "Enter the container name.";
  else if (container.length > LIMITS.containerName) errors.container = `Use at most ${LIMITS.containerName} characters.`;
  else if (!CONTAINER_NAME_PATTERN.test(container)) {
    errors.container = "Use letters, numbers, dots, dashes or underscores, starting with a letter or number.";
  }
  if (message.length < LIMITS.errorMin) errors.message = `Describe the problem in at least ${LIMITS.errorMin} characters.`;
  else if (message.length > LIMITS.errorMax) errors.message = `Use at most ${LIMITS.errorMax} characters.`;
  return errors;
}

interface Props {
  open: boolean; // Khula hai?
  onClose: () => void;
  onCreated: (id: number) => void; // Bannay ke baad
}

export function NewIncidentDialog({ open, onClose, onCreated }: Props) {
  const toast = useToast();
  const create = useCreateIncident(); // Mutation
  const [values, setValues] = useState<NewIncidentValues>({ container: "", message: "" }); // Form ki values
  const [errors, setErrors] = useState<Partial<Record<keyof NewIncidentValues, string>>>({}); // Field ki ghaltiyan
  const [serverError, setServerError] = useState<{ message: string; existingId?: number } | null>(null); // Server ka error

  // Dialog band karna (form saaf)
  function close() {
    setValues({ container: "", message: "" });
    setErrors({});
    setServerError(null);
    create.reset();
    onClose();
  }

  // Submit
  function submit(event: FormEvent) {
    event.preventDefault(); // Page reload na ho
    const found = validateNewIncident(values);
    setErrors(found);
    setServerError(null);
    if (Object.keys(found).length > 0) return; // Pehle ghaltiyan theek karo
    create.mutate(
      { container_name: values.container.trim(), error_message: values.message.trim() },
      {
        onSuccess: (incident) => {
          toast.push({ tone: "success", title: `Incident #${incident.id} queued`, message: "The worker will pick it up on its next round." });
          setValues({ container: "", message: "" });
          onCreated(incident.id);
        },
        onError: (error) => setServerError(explainCreateError(error)),
      },
    );
  }

  return (
    <Modal
      open={open}
      title="New incident"
      onClose={close}
      footer={
        <>
          <Button onClick={close}>Cancel</Button>
          <Button variant="primary" type="submit" form="new-incident-form" loading={create.isPending}>
            Queue incident
          </Button>
        </>
      }
    >
      <p className="muted modal__intro">
        This adds the incident to the worker's queue. The worker diagnoses it and asks for approval before any restart.
      </p>
      <form id="new-incident-form" className="form" onSubmit={submit} noValidate>
        <Field label="Container name" htmlFor="new-container" error={errors.container} hint="For example: test-nginx">
          <input
            id="new-container"
            className="input input--mono"
            value={values.container}
            onChange={(event) => setValues({ ...values, container: event.target.value })}
            autoComplete="off"
            spellCheck={false}
            aria-invalid={Boolean(errors.container)}
            aria-describedby={errors.container ? "new-container-error" : "new-container-hint"}
          />
        </Field>
        <Field label="What is wrong?" htmlFor="new-message" error={errors.message} hint="A short description of the symptom.">
          <textarea
            id="new-message"
            className="input"
            rows={4}
            value={values.message}
            onChange={(event) => setValues({ ...values, message: event.target.value })}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "new-message-error" : "new-message-hint"}
          />
        </Field>
        {serverError ? (
          <div className="callout callout--danger" role="alert">
            {serverError.message}{" "}
            {serverError.existingId ? (
              <Link to={`/incidents/${serverError.existingId}`} onClick={close}>
                Open incident #{serverError.existingId}
              </Link>
            ) : null}
          </div>
        ) : null}
      </form>
    </Modal>
  );
}
