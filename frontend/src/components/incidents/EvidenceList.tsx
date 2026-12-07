// EvidenceList.tsx
// Is file ka kaam: diagnosis ke evidence quotes (jo logs se hu-ba-hu liye gaye) monospace me dikhana.

export function EvidenceList({ items }: { items: string[] }) {
  if (items.length === 0) return <p className="muted">No evidence was recorded for this diagnosis.</p>;
  return (
    <ul className="evidence">
      {items.map((quote, index) => (
        <li key={index}>
          <blockquote>
            <code>{quote}</code>
          </blockquote>
        </li>
      ))}
    </ul>
  );
}
