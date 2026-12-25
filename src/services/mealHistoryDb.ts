
import { SavedMealRecord } from '../types/nutrition';

const DB_NAME = 'nutrivision-ai-db';
const DB_VERSION = 2;
const MEALS_STORE = 'meals';
const TEST_STORE = 'testSamples';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(MEALS_STORE)) {
        const meals = db.createObjectStore(MEALS_STORE, {
          keyPath: 'id',
        });
        meals.createIndex('createdAt', 'createdAt', { unique: false });
        meals.createIndex('dateKey', 'dateKey', { unique: false });
      }

      if (!db.objectStoreNames.contains(TEST_STORE)) {
        const tests = db.createObjectStore(TEST_STORE, {
          keyPath: 'id',
        });
        tests.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open local database.'));
  });
}

export async function saveMealToHistory(
  meal: SavedMealRecord
): Promise<void> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(MEALS_STORE, 'readwrite');
    transaction.objectStore(MEALS_STORE).put(meal);

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

export async function getAllSavedMeals(): Promise<SavedMealRecord[]> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const request = db
      .transaction(MEALS_STORE, 'readonly')
      .objectStore(MEALS_STORE)
      .getAll();

    request.onsuccess = () => {
      db.close();

      const meals = request.result as SavedMealRecord[];

      resolve(
        meals.sort(
          (a, b) =>
            new Date(String(b.createdAt)).getTime() -
            new Date(String(a.createdAt)).getTime()
        )
      );
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

export async function deleteMealFromHistory(id: string): Promise<void> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(MEALS_STORE, 'readwrite');
    transaction.objectStore(MEALS_STORE).delete(id);

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

export async function clearAllMealHistory(): Promise<void> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(MEALS_STORE, 'readwrite');
    transaction.objectStore(MEALS_STORE).clear();

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

export interface EvaluationRecord {
  id: string;
  fileName: string;
  actualLabel: string;
  predictedLabel: string;
  confidence: number;
  inferenceTimeMs: number;
  modelName: string;
  isCorrect: boolean;
  createdAt: number;
}

export async function saveEvaluationRecord(
  record: EvaluationRecord
): Promise<void> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(TEST_STORE, 'readwrite');
    transaction.objectStore(TEST_STORE).put(record);

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

export async function getAllEvaluationRecords(): Promise<EvaluationRecord[]> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const request = db
      .transaction(TEST_STORE, 'readonly')
      .objectStore(TEST_STORE)
      .getAll();

    request.onsuccess = () => {
      db.close();

      const records = request.result as EvaluationRecord[];

      resolve(
        records.sort((a, b) => b.createdAt - a.createdAt)
      );
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

export async function deleteEvaluationRecord(id: string): Promise<void> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(TEST_STORE, 'readwrite');
    transaction.objectStore(TEST_STORE).delete(id);

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

export async function clearAllEvaluationRecords(): Promise<void> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(TEST_STORE, 'readwrite');
    transaction.objectStore(TEST_STORE).clear();

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}
