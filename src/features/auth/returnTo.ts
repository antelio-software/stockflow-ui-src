export const normalizeReturnToPath = (value?: string | null): string | null => {
  if (!value) {
    return null;
  }

  if (!value.startsWith('/') || value.startsWith('//')) {
    return null;
  }

  try {
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin) {
      return null;
    }

    const normalized = `${url.pathname}${url.search}${url.hash}`;

    // Reject malformed percent-encoding such as "/%".
    decodeURI(normalized);

    return normalized;
  } catch {
    return null;
  }
};
