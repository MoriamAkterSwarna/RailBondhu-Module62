import { authApi } from "@/lib/api";
import type { Transaction } from "@/types/transaction";

export const fetchAdminTransactions = () =>
  authApi<Transaction[]>("/payment/transactions");

export const fetchPassengerTransactions = () =>
  authApi<Transaction[]>("/payment/transactions/passenger");

export const fetchOperatorTransactions = () =>
  authApi<Transaction[]>("/payment/transactions/operator");
