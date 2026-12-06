import type { ReactNode } from 'react';

export function PageHeader({ title, helper, action }: { title: string; helper: string; action?: ReactNode }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        <p>{helper}</p>
      </div>
      {action}
    </div>
  );
}
