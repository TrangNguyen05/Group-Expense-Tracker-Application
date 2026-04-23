import { pushNotification } from "../utils/notifications";
import { formatVND } from "../utils/formatCurrency";

export interface DebtReminderPayload {
  /** The user being reminded */
  debtorName: string;
  /** Email of the debtor (for future email integration) */
  debtorEmail?: string;
  /** The user sending the reminder */
  creditorName: string;
  /** Amount owed */
  amount: number;
  /** Optional note */
  note?: string;
}

/**
 * Sends a debt reminder notification.
 * @param groupId  - ID of the group the debt belongs to
 * @param payload  - Reminder details
 */
export const sendDebtReminder = async (
  groupId: number,
  payload: DebtReminderPayload,
): Promise<void> => {
  const { debtorName, creditorName, amount, note } = payload;

  pushNotification(debtorName, {
    type: "settlement_suggested",
    title: "Reminder: You owe a debt",
    message: `${creditorName} reminds you to pay ${formatVND(amount)}${note ? `: ${note}` : ""}.`,
    groupId,
    actor: creditorName,
    amount,
    priority: "high",
    actionLabel: "View Group",
    actionRoute: `/group/${groupId}`,
  });
};