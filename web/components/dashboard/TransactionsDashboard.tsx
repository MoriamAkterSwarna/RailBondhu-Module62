"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import {
  fetchAdminTransactions,
  fetchOperatorTransactions,
  fetchPassengerTransactions,
} from "@/lib/transactions";
import type { Transaction } from "@/types/transaction";
import { TransactionsList } from "./TransactionsList";

type TransactionsRole = "admin" | "operator" | "passenger";

const headings: Record<TransactionsRole, { title: string; description: string }> = {
  admin: {
    title: "Transactions",
    description: "All payment transactions recorded across RailBondhu.",
  },
  operator: {
    title: "Transactions",
    description: "Payments for bookings made on your trains.",
  },
  passenger: {
    title: "My transactions",
    description: "Payment history for your tickets and bookings.",
  },
};

export function TransactionsDashboard({ role }: { role: TransactionsRole }) {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(role === "admin");
  const [error, setError] = useState("");
  const email = session?.user.email;
  const operatorId = session?.user.id;
  const identity = role === "passenger" ? email : operatorId;

  useEffect(() => {
    if (role === "admin") {
      let active = true;
      fetchAdminTransactions()
        .then((result) => {
          if (active) {
            setTransactions(result);
            setError("");
          }
        })
        .catch((cause: unknown) => {
          if (active) {
            setError(
              cause instanceof Error
                ? cause.message
                : "Could not load transactions",
            );
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }

    if (sessionPending) return;
    if (!identity) return;

    let active = true;
    const request =
      role === "passenger"
        ? fetchPassengerTransactions(identity)
        : fetchOperatorTransactions(identity);
    request
      .then((result) => {
        if (active) {
          setTransactions(result);
          setError("");
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not load transactions",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [email, identity, operatorId, role, sessionPending]);

  if (role !== "admin" && sessionPending) return null;

  if (role !== "admin" && !session) {
    return (
      <div className="rounded-xl border border-border bg-card p-10 text-center">
        <h1 className="text-lg font-semibold">Log in to see transactions</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sign in to view your payment history.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-flex h-10 items-center rounded-lg bg-[#15653D] px-5 text-sm font-semibold text-white"
        >
          Log in
        </Link>
      </div>
    );
  }

  const heading = headings[role];
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">{heading.title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {heading.description}
      </p>
      <TransactionsList
        transactions={transactions}
        loading={loading && (role === "admin" || Boolean(identity))}
        error={error}
      />
    </div>
  );
}
