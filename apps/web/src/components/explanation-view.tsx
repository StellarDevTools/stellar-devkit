import type { ErrorExplanation } from '@stellar-devkit/diagnostics/error-registry';
import { Alert, Badge, Card } from './results';

export function ExplanationView({ explanation }: { explanation: ErrorExplanation }) {
  if (!explanation.recognized || !explanation.diagnostic) {
    return (
      <Alert tone="warning" title="No match in the error registry">
        {explanation.message} Matching is pattern based. Custom contract errors such as
        <code className="mx-1 font-mono">Error(Contract, #3)</code>
        are defined by the contract itself, so check its source or error enum.
      </Alert>
    );
  }

  const { diagnostic } = explanation;
  return (
    <Card>
      <div className="space-y-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold">{diagnostic.title}</h2>
            <Badge>{diagnostic.code}</Badge>
          </div>
          <p className="mt-2 text-sm">{diagnostic.explanation}</p>
        </div>

        <div>
          <h3 className="mb-2 font-semibold">Likely causes</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {diagnostic.causes.map((cause, index) => (
              <li key={index}>{cause}</li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-2 font-semibold">What to try</h3>
          <ol className="list-decimal space-y-1 pl-5 text-sm">
            {diagnostic.recommendations.map((recommendation, index) => (
              <li key={index}>{recommendation}</li>
            ))}
          </ol>
        </div>

        {diagnostic.docsUrl && (
          <a
            href={diagnostic.docsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-sm underline underline-offset-4"
          >
            Official documentation
          </a>
        )}
      </div>
    </Card>
  );
}
