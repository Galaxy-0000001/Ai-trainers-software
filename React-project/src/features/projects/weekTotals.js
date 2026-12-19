/** A project's totals worked out from every week entered (each week holds only its own numbers). */
export function weekTotals(project) {
  const weeks = (project.history ?? []).filter((week) => week.totals);
  const sum = (key) => weeks.reduce((total, week) => total + Number(week[key] ?? 0), 0);
  const tasksCompleted = sum('tasksCompleted');
  const tasksPaid = sum('tasksPaid');
  return {
    tasksCompleted,
    tasksPaid,
    unpaidTasks: Math.max(0, tasksCompleted - tasksPaid),
    amountReceived: Math.round(sum('amountInr') * 100) / 100,
    amountReceivedUsd: Math.round(sum('amountUsd') * 100) / 100,
  };
}
