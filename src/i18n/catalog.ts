export type MessageCatalog = {
  [key: string]: string | MessageCatalog;
};

function isMessageCatalog(value: string | MessageCatalog): value is MessageCatalog {
  return typeof value === 'object' && value !== null;
}

export function mergeMessageCatalogs(
  fallback: MessageCatalog,
  localized: MessageCatalog,
): MessageCatalog {
  const merged: MessageCatalog = { ...fallback };

  for (const [key, value] of Object.entries(localized)) {
    const fallbackValue = fallback[key];
    merged[key] =
      fallbackValue !== undefined &&
      isMessageCatalog(fallbackValue) &&
      isMessageCatalog(value)
        ? mergeMessageCatalogs(fallbackValue, value)
        : value;
  }

  return merged;
}
