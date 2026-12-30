/* THE switch for the app stores. When a store has approved Vaulta and its page opens, set live to true for that store.
   Nothing else needs to change: the home pages and /get/ read this file. A store with no url is treated as not live. */
window.VAULTA_STORES = {
  ios: { live: false, url: 'https://apps.apple.com/app/id6852159695' }, // same id as APP in scripts/store/apple.mjs
  android: { live: false, url: 'https://play.google.com/store/apps/details?id=com.eightseneca.vaulta' },
};
