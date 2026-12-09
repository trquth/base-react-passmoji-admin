import { memo, type FC, type ReactNode } from "react";
import { cn } from "~/components/common/shadcn";

export interface TableColumn { key: string; header: string; align?: "left" | "right"; hidden?: boolean }

/** Table that scrolls sideways under `minWidth`; header on TABLE_HEAD. Rows are passed as ReactNode so each page owns its cells. */
export const TableWrapper: FC<{ columns: TableColumn[]; minWidth: number; children: ReactNode; bordered?: boolean; caption?: string }> = memo(({ columns, minWidth, children, bordered, caption }) => (
  <div className={cn("overflow-x-auto", bordered && "rounded-xl border border-(--color-w-border)")}>
    <table style={{ minWidth }} className="w-full border-collapse text-[14px]">
      {caption && <caption className="sr-only">{caption}</caption>}
      <thead>
        <tr className={cn("text-left text-(--color-w-ink-soft)", bordered && "bg-(--color-w-table-head)")}>
          {columns.map((c) => (
            <th key={c.key} scope="col" className={cn("px-3 py-3 font-semibold first:pl-5 last:pr-5", c.align === "right" && "text-right")}>{c.hidden ? <span className="sr-only">{c.header}</span> : c.header}</th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
));
