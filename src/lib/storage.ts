import { seedData } from "@/lib/seedData";
import type { LmsData } from "@/types/lms";

/**
 * SSR-safe LocalStorage access for the LMS collections.
 *
 * On the server, reads return an empty list and writes return false. To avoid
 * hydration mismatches, call these from effects or event handlers, not while
 * rendering.
 */

const KEY_PREFIX = "lms:v1:";

export type CollectionName = keyof LmsData;
type Item<K extends CollectionName> = LmsData[K][number];

const COLLECTIONS = Object.keys(seedData) as CollectionName[];

/** Returns null on the server, or when the browser blocks storage. */
function getStore(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isItemList(value: unknown): value is { id: string }[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as { id?: unknown }).id === "string",
    )
  );
}

/** Returns null when the collection is missing, corrupted, or unreadable. */
function readCollection<K extends CollectionName>(name: K): LmsData[K] | null {
  try {
    const raw = getStore()?.getItem(KEY_PREFIX + name);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isItemList(parsed) ? (parsed as LmsData[K]) : null;
  } catch {
    return null;
  }
}

/** Reads a collection. Falls back to seed data if nothing valid is stored. */
export function getCollection<K extends CollectionName>(name: K): LmsData[K] {
  if (typeof window === "undefined") return [] as unknown as LmsData[K];
  return readCollection(name) ?? structuredClone(seedData[name]);
}

/** Replaces a collection. Returns false if it could not be saved. */
export function saveCollection<K extends CollectionName>(
  name: K,
  items: LmsData[K],
): boolean {
  const store = getStore();
  if (!store) return false;
  try {
    store.setItem(KEY_PREFIX + name, JSON.stringify(items));
    return true;
  } catch (error) {
    console.error(`Could not save "${name}" to LocalStorage.`, error);
    return false;
  }
}

/** Adds an item, or replaces the one with the same id. */
export function upsertItem<K extends CollectionName>(
  name: K,
  item: Item<K>,
): boolean {
  const items: Item<K>[] = [...getCollection(name)];
  const index = items.findIndex(({ id }) => id === item.id);
  if (index === -1) items.push(item);
  else items[index] = item;
  return saveCollection(name, items as LmsData[K]);
}

/** Removes an item by id. Does not remove records that refer to it. */
export function removeItem(name: CollectionName, id: string): boolean {
  const items = getCollection(name).filter((item) => item.id !== id);
  return saveCollection(name, items as LmsData[typeof name]);
}

/** Seeds missing or corrupted collections and leaves valid ones untouched. */
export function initializeStorage(): boolean {
  if (!getStore()) return false;
  return COLLECTIONS.map(
    (name) =>
      readCollection(name) !== null || saveCollection(name, seedData[name]),
  ).every(Boolean);
}

/** Discards all changes and restores the seed data. */
export function resetStorage(): boolean {
  return COLLECTIONS.map((name) => saveCollection(name, seedData[name])).every(
    Boolean,
  );
}
