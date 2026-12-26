'use client';

import { useState } from 'react';
import { explainError, type ErrorExplanation } from '@stellar-devkit/diagnostics/error-registry';
import { ToolPage } from '@/components/tool-page';
import { Button, TextAreaField } from '@/components/form';
import { Card } from '@/components/results';
import { ExplanationView } from '@/components/explanation-view';
import { EXAMPLE_ERRORS } from '@/lib/examples';

export default function ErrorExplainerPage() {
  const [input, setInput] = useState('');
  const [explanation, setExplanation] = useState<ErrorExplanation | null>(null);
  const [touched, setTouched] = useState(false);

  const explain = (value = input) => {
    setTouched(true);
    if (!value.trim()) return;
    setExplanation(explainError(value));
  };

  return (
    <ToolPage
      title="Error Explainer"
      description="Paste a Soroban or Stellar error message to see what it means and how to fix it."
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          explain();
        }}
        noValidate
      >
        <Card>
          <div className="space-y-4">
            <TextAreaField
              label="Error message"
              mono
              rows={4}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) explain();
              }}
              placeholder="Error(Storage, MissingValue)"
              error={touched && !input.trim() ? 'Paste an error message first.' : null}
              hint="Press Ctrl+Enter to explain."
            />
            <div className="flex gap-3">
              <Button type="submit">Explain error</Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setInput('');
                  setExplanation(null);
                  setTouched(false);
                }}
              >
                Clear
              </Button>
            </div>
          </div>
        </Card>
      </form>

      {explanation ? (
        <ExplanationView explanation={explanation} />
      ) : (
        <Card title="Common errors">
          <ul className="space-y-2">
            {EXAMPLE_ERRORS.map((example) => (
              <li key={example.input}>
                <button
                  type="button"
                  onClick={() => {
                    setInput(example.input);
                    explain(example.input);
                  }}
                  className="w-full rounded-md border border-border px-3 py-2 text-left hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="block font-mono text-sm">{example.input}</span>
                  <span className="block text-xs text-muted-foreground">{example.hint}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </ToolPage>
  );
}
