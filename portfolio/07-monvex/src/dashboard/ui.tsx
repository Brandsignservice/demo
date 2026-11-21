// Dashboard-only interface state: the selected month, transaction filters and which panels are open.
import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react';
import type { CategoryId } from '../data/categories';
import { CURRENT_MONTH } from '../data/seed';

export interface TxnFilters {
  q: string;
  type: 'all' | 'in' | 'out' | 'transfer';
  month: string;
  cats: CategoryId[];
  sort: 'new' | 'old' | 'big';
}
export const NO_FILTERS: TxnFilters = { q: '', type: 'all', month: 'all', cats: [], sort: 'new' };

export type GoalDialogState = null | { mode: 'create' } | { mode: 'edit'; id: string } | { mode: 'fund'; id?: string; direction: 'add' | 'withdraw' };

interface DashUI {
  month: string;
  setMonth: (key: string) => void;
  filters: TxnFilters;
  setFilters: (patch: Partial<TxnFilters>) => void;
  resetFilters: () => void;
  openTxn: string | null;
  setOpenTxn: (id: string | null) => void;
  noticesOpen: boolean;
  setNoticesOpen: (v: boolean) => void;
  goalDialog: GoalDialogState;
  setGoalDialog: (v: GoalDialogState) => void;
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}
const Ctx = createContext<DashUI | null>(null);

export function DashUIProvider({ children }: { children: ReactNode }) {
  const [month, setMonth] = useState(CURRENT_MONTH);
  const [filters, setAll] = useState<TxnFilters>(NO_FILTERS);
  const [openTxn, setOpenTxn] = useState<string | null>(null);
  const [noticesOpen, setNoticesOpen] = useState(false);
  const [goalDialog, setGoalDialog] = useState<GoalDialogState>(null);
  const [collapsed, setCollapsed] = useState(false);
  const setFilters = useCallback((patch: Partial<TxnFilters>) => setAll((f) => ({ ...f, ...patch })), []);
  const resetFilters = useCallback(() => setAll(NO_FILTERS), []);
  const value = useMemo(
    () => ({ month, setMonth, filters, setFilters, resetFilters, openTxn, setOpenTxn, noticesOpen, setNoticesOpen, goalDialog, setGoalDialog, collapsed, setCollapsed }),
    [month, filters, setFilters, resetFilters, openTxn, noticesOpen, goalDialog, collapsed],
  );
  return <Ctx value={value}>{children}</Ctx>;
}

export function useDash() {
  const ctx = use(Ctx);
  if (!ctx) throw new Error('useDash must be used inside <DashUIProvider>');
  return ctx;
}
