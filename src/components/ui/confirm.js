let showDialog = null;

/** Used by ConfirmDialog, which is mounted once in App. */
export const registerConfirmDialog = (show) => {
  showDialog = show;
  return () => { if (showDialog === show) showDialog = null; };
};

/** Asks the user in the app's own dialog; resolves to true only when they confirm. tone: 'primary' | 'danger' */
export const confirmAction = (options) => new Promise((resolve) => {
  if (showDialog) showDialog({ ...options, resolve });
  else resolve(false);
});
