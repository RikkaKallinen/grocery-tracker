import { ChevronRight, History } from "lucide-react";
import { Link } from "../components/Link";
import { SpendingPanel } from "../components/history/SpendingPanel";
import { EmptyState } from "../components/ui/EmptyState";
import { formatDay } from "../lib/dates";
import { formatCents } from "../lib/money";
import { useApp } from "../state/context";

export function HistoryPage() {
  const { state } = useApp();

  return (
    <>
      <header className="page-header">
        <p className="label">Past trips</p>
        <h1>History</h1>
      </header>

      {state.history.length === 0 ? (
        <EmptyState icon={History} title="No trips yet">
          Finished trips show up here with what you spent and what wasn't on
          your list.
        </EmptyState>
      ) : (
        <>
          <SpendingPanel history={state.history} />
          <ul className="item-list">
            {state.history.map((trip) => {
              const over = trip.spentCents > trip.budgetCents;
              const offListTotal = trip.items
                .filter((item) => item.offList)
                .reduce(
                  (sum, item) => sum + item.unitPriceCents * item.quantity,
                  0,
                );
              return (
                <li key={trip.id}>
                  <Link to={`/history/${trip.id}`} className="card history-row">
                    <span className="history-date">
                      {formatDay(trip.endedAt)}
                      {trip.storeName && (
                        <span className="history-store">{trip.storeName}</span>
                      )}
                    </span>
                    <span className="history-figures">
                      <span>
                        <span className="label">Spent</span>
                        <span
                          className={
                            over ? "history-spent is-over" : "history-spent"
                          }
                        >
                          {formatCents(trip.spentCents)}
                        </span>
                      </span>
                      <span>
                        <span className="label">Budget</span>
                        <span>{formatCents(trip.budgetCents)}</span>
                      </span>
                      <span>
                        <span className="label">Off-list</span>
                        <span>{formatCents(offListTotal)}</span>
                      </span>
                    </span>
                    <ChevronRight
                      size={18}
                      className="history-chevron"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
