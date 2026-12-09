(function (global) {
  "use strict";

  const DATABASE_NAME = "reference-mark-photos";
  const DATABASE_VERSION = 1;
  const STORE_NAME = "photoPairs";

  function openDatabase() {
    return new Promise(function (resolve, reject) {
      if (!global.indexedDB) {
        reject(new Error("IndexedDB is not available in this browser."));
        return;
      }

      const request = global.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
      request.onupgradeneeded = function () {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE_NAME)) {
          database.createObjectStore(STORE_NAME, { keyPath: "id" });
        }
      };
      request.onsuccess = function () {
        resolve(request.result);
      };
      request.onerror = function () {
        reject(request.error || new Error("Could not open the photo database."));
      };
      request.onblocked = function () {
        reject(new Error("The photo database upgrade is blocked."));
      };
    });
  }

  function createId() {
    const randomPart = global.crypto && typeof global.crypto.randomUUID === "function"
      ? global.crypto.randomUUID()
      : global.crypto && typeof global.crypto.getRandomValues === "function"
      ? Array.from(global.crypto.getRandomValues(new Uint8Array(12)), function (value) {
          return value.toString(16).padStart(2, "0");
        }).join("")
      : Math.random().toString(36).slice(2);
    return String(Date.now()).padStart(13, "0") + "-" + randomPart;
  }

  function savePair(images) {
    return openDatabase().then(function (database) {
      return new Promise(function (resolve, reject) {
        const record = {
          id: createId(),
          cutoutImage: images.cutoutImage,
          originalImage: images.originalImage,
        };
        let settled = false;
        const transaction = database.transaction(STORE_NAME, "readwrite");

        function fail(error) {
          if (settled) return;
          settled = true;
          database.close();
          reject(error || new Error("The photo pair could not be saved."));
        }

        transaction.objectStore(STORE_NAME).add(record);
        transaction.oncomplete = function () {
          if (settled) return;
          settled = true;
          database.close();
          resolve(record);
        };
        transaction.onerror = function () {
          fail(transaction.error);
        };
        transaction.onabort = function () {
          fail(transaction.error);
        };
      });
    });
  }

  function getRecord(id) {
    return openDatabase().then(function (database) {
      return new Promise(function (resolve, reject) {
        let result = null;
        let settled = false;
        const transaction = database.transaction(STORE_NAME, "readonly");
        const request = transaction.objectStore(STORE_NAME).get(id);

        function fail(error) {
          if (settled) return;
          settled = true;
          database.close();
          reject(error || new Error("The saved photo could not be read."));
        }

        request.onsuccess = function () {
          result = request.result || null;
        };
        transaction.oncomplete = function () {
          if (settled) return;
          settled = true;
          database.close();
          resolve(result);
        };
        transaction.onerror = function () {
          fail(transaction.error);
        };
        transaction.onabort = function () {
          fail(transaction.error);
        };
      });
    });
  }

  function getAllRecords() {
    return openDatabase().then(function (database) {
      return new Promise(function (resolve, reject) {
        let records = [];
        let settled = false;
        const transaction = database.transaction(STORE_NAME, "readonly");
        const request = transaction.objectStore(STORE_NAME).getAll();

        function fail(error) {
          if (settled) return;
          settled = true;
          database.close();
          reject(error || new Error("The saved photos could not be read."));
        }

        request.onsuccess = function () {
          records = request.result || [];
        };
        transaction.oncomplete = function () {
          if (settled) return;
          settled = true;
          database.close();
          records.sort(function (a, b) {
            return String(a.id).localeCompare(String(b.id));
          });
          resolve(records);
        };
        transaction.onerror = function () {
          fail(transaction.error);
        };
        transaction.onabort = function () {
          fail(transaction.error);
        };
      });
    });
  }

  function deleteRecord(id) {
    return openDatabase().then(function (database) {
      return new Promise(function (resolve, reject) {
        let settled = false;
        const transaction = database.transaction(STORE_NAME, "readwrite");
        transaction.objectStore(STORE_NAME).delete(id);

        function fail(error) {
          if (settled) return;
          settled = true;
          database.close();
          reject(error || new Error("The photo pair could not be deleted."));
        }

        transaction.oncomplete = function () {
          if (settled) return;
          settled = true;
          database.close();
          resolve(true);
        };
        transaction.onerror = function () {
          fail(transaction.error);
        };
        transaction.onabort = function () {
          fail(transaction.error);
        };
      });
    });
  }

  function getLatestRecord() {
    return openDatabase().then(function (database) {
      return new Promise(function (resolve, reject) {
        let records = [];
        let settled = false;
        const transaction = database.transaction(STORE_NAME, "readonly");
        const request = transaction.objectStore(STORE_NAME).getAll();

        function fail(error) {
          if (settled) return;
          settled = true;
          database.close();
          reject(error || new Error("The saved photos could not be read."));
        }

        request.onsuccess = function () {
          records = request.result || [];
        };
        transaction.oncomplete = function () {
          if (settled) return;
          settled = true;
          database.close();
          records.sort(function (a, b) {
            return String(b.id).localeCompare(String(a.id));
          });
          resolve(records[0] || null);
        };
        transaction.onerror = function () {
          fail(transaction.error);
        };
        transaction.onabort = function () {
          fail(transaction.error);
        };
      });
    });
  }

  global.PhotoStore = {
    savePair: savePair,
    getById: getRecord,
    getAll: getAllRecords,
    deleteById: deleteRecord,
    getLatest: getLatestRecord,
  };
})(window);
