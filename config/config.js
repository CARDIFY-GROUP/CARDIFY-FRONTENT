window.CARDIFY_API_URL = window.CARDIFY_API_URL || 'http://localhost:4000';
// Set to true only when the backend and database are configured.
window.CARDIFY_USE_BACKEND = window.CARDIFY_USE_BACKEND === true;
window.CARDIFY_DEMO_ADMIN_EMAIL =
  window.CARDIFY_USE_BACKEND
    ? ''
    : (localStorage.getItem('cardify:demoAdminEmail') || '').trim().toLowerCase();
