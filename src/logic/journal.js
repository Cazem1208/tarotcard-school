// Finished readings, kept on this device only. Each is known by the moment it was finished.
const MOST = 100;
export const addEntry = (journal = [], entry) => [{ note: '', ...entry }, ...journal].slice(0, MOST);
export const setNote = (journal = [], at, note) => journal.map(e => (e.at === at ? { ...e, note } : e));
export const removeEntry = (journal = [], at) => journal.filter(e => e.at !== at);
