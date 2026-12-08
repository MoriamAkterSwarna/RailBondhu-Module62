"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PaginationMeta } from "@/types/pagination";

type PaginatorProps = {
  meta: PaginationMeta;
  disabled?: boolean;
  onPageChange: (page: number) => void;
};

export function Paginator({ meta, disabled = false, onPageChange }: PaginatorProps) {
  if (meta.totalPages <= 1) return null;

  const isFirst = meta.page <= 1;
  const isLast = meta.page >= meta.totalPages;

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-5 py-3 text-xs"
    >
      <p className="text-muted-foreground">
        Page <span className="font-medium text-foreground">{meta.page}</span> of{" "}
        <span className="font-medium text-foreground">{meta.totalPages}</span> ·{" "}
        {meta.total} {meta.total === 1 ? "booking" : "bookings"}
      </p>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || isFirst}
          onClick={() => onPageChange(meta.page - 1)}
          className="h-8 gap-1 border-border px-2.5 text-xs hover:border-[#15653D]/40 hover:bg-[#15653D]/5 hover:text-[#15653D]"
        >
          <ChevronLeft className="size-3.5" aria-hidden />
          Previous
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || isLast}
          onClick={() => onPageChange(meta.page + 1)}
          className="h-8 gap-1 border-border px-2.5 text-xs hover:border-[#15653D]/40 hover:bg-[#15653D]/5 hover:text-[#15653D]"
        >
          Next
          <ChevronRight className="size-3.5" aria-hidden />
        </Button>
      </div>
    </nav>
  );
}
