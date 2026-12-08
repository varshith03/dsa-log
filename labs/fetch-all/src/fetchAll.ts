
export async function fetchAll(
  urls: string[],
  options: { limit: number; retries: number }
): Promise<any[]> {

  const results: any[] = new Array(urls.length);
  let nextIndex = 0;

  async function fetchWithRetry(url: string) {
    for (let attempt = 0; attempt <= options.retries; attempt++) {
      try {
        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        return await response.json();

      } catch (error) {
        if (attempt === options.retries) {
          throw error;
        }

        const delay = 1000 * 2 ** attempt;

        console.log(`Retrying ${url} in ${delay}ms`);

        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  async function worker() {
    while (nextIndex < urls.length) {
      const index = nextIndex++;

      console.log(`Fetching: ${urls[index]}`);

      results[index] = await fetchWithRetry(urls[index]);
    }
  }

  const workers = Array.from(
    { length: Math.min(options.limit, urls.length) },
    () => worker()
  );

  await Promise.all(workers);

  return results;
}
