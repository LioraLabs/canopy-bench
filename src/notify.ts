const NTFY_URL = "https://ntfy.sh/canopy-test-results";

export async function notify(
  title: string,
  message: string,
  priority: "default" | "high" = "default",
): Promise<void> {
  try {
    await fetch(NTFY_URL, {
      method: "POST",
      headers: { Title: title, Priority: priority },
      body: message,
    });
  } catch (err) {
    // Don't let notification failures break the benchmark
    console.error(`ntfy failed: ${err}`);
  }
}
