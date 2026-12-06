import { lazy } from 'react';

// Loads a page only when someone opens it, so shoppers never download the admin code.
// After a new deploy the old file names are gone: a failed load reloads the page once
// to pick up the new files instead of showing an error.
const RELOAD_KEY = 'gammax_chunk_reload';

const readFlag = () => {
  try {
    return sessionStorage.getItem(RELOAD_KEY);
  } catch {
    return '1';
  }
};

const writeFlag = (value) => {
  try {
    if (value) sessionStorage.setItem(RELOAD_KEY, value);
    else sessionStorage.removeItem(RELOAD_KEY);
  } catch {
    // storage blocked: we simply won't auto-reload
  }
};

export const lazyPage = (load) =>
  lazy(() =>
    load()
      .then((mod) => {
        writeFlag(null);
        return mod;
      })
      .catch((error) => {
        if (!readFlag()) {
          writeFlag('1');
          window.location.reload();
          return new Promise(() => {});
        }
        throw error;
      }),
  );
