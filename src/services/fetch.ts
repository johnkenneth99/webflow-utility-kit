type Result<T> = { ok: true; value: T } | { ok: false; error: string };

interface GetDataParams {
  url: string;
  payload: Record<string, string>;
  options?: Omit<RequestInit, "method">;
}

export const getData = async <T>(params: GetDataParams): Promise<Result<T>> => {
  const { url, payload, options } = params;

  const query = new URLSearchParams(payload).toString();
  const urlWithQuery = `${url}?${query}`;

  return fetcher(urlWithQuery, { method: "GET", ...options });
};

interface PostDataParams {
  url: string;
  payload: Record<string, unknown>;
  options?: Omit<RequestInit, "method" | "body">;
}

export const postData = async <T>(
  params: PostDataParams,
): Promise<Result<T>> => {
  const { payload, url, options } = params;

  return fetcher(url, {
    method: "POST",
    body: JSON.stringify(payload),
    ...options,
  });
};

const fetcher = async <T>(
  url: string,
  options?: RequestInit,
): Promise<Result<T>> => {
  try {
    const { headers, ...rest } = options || {};

    const response = await fetch(url, {
      headers: { "Content-Type": "application/json", ...headers },
      ...rest,
    });

    if (!response.ok) {
      return {
        ok: false,
        error: `Status: ${response.status}\nError: ${response.statusText}`,
      };
    }

    const data = await response.json();

    return { ok: true, value: data };
  } catch (error) {
    if (error instanceof Error) {
      return { ok: false, error: error.message };
    }

    return { ok: false, error: JSON.stringify(error) };
  }
};
