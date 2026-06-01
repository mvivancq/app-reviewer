const POLLING_INTERVAL_MS = 24 * 60 * 60 * 1000;

export function startPolling(task: () => Promise<void>): void {
  task();

  setInterval(async () => {
    try {
      await task();
    } catch (error) {
      console.error("Polling failed", error);
    }
  }, POLLING_INTERVAL_MS);
}
