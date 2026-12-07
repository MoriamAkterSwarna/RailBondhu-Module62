import { api } from "@/lib/api";
import type { Transaction } from "@/types/transaction";

export const fetchAdminTransactions = () =>
  api<Transaction[]>("/payment/transactions");

export const fetchPassengerTransactions = (email: string) =>
  api<Transaction[]>(
    `/payment/transactions/passenger?email=${encodeURIComponent(email)}`,
  );

export const fetchOperatorTransactions = (operatorId: string) =>
  api<Transaction[]>(
    `/payment/transactions/operator?operatorId=${encodeURIComponent(operatorId)}`,
  );
