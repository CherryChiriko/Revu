// Queue status of an unpaused card from its schedule alone (same rule as the database
// trigger). Needed on resume: a paused card is loaded with status "suspended".
export const scheduleStatus = ({ last_studied, repetitions, due_date }) => {
  if (!last_studied && !repetitions && !due_date) return "new";
  return due_date && Date.parse(due_date) <= Date.now() ? "due" : "waiting";
};

/**
 * Determines a card's display status based on its stored progress.
 * @param {Object} progress - The card's progress object (from Redux/DB).
 * @returns {string} The computed queue status: 'due', 'waiting', 'new', or 'suspended'.
 */
export const getCardStatus = (progress) => {
  if (progress.suspended) return "suspended";

  const now = Date.now();

  switch (progress.status) {
    case "new":
    case "due":
      return progress.status;

    case "waiting": {
      const due = progress.due_date ? Date.parse(progress.due_date) : null;
      return due !== null && due <= now ? "due" : "waiting";
    }

    default:
      return "new";
  }
};
