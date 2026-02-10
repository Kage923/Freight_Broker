/**
 * Firebase Email/Password auth for broker portal.
 * Requires firebase-config.js and Firebase compat scripts to be loaded first.
 */
(function () {
  let authInitialized = false;
  let authReady = null;

  function getAuth() {
    if (typeof firebase === 'undefined' || !firebase.auth) return null;
    return firebase.auth();
  }

  function init() {
    if (authInitialized) return Promise.resolve();
    var config = window.FIREBASE_CONFIG;
    if (!config || !config.apiKey || config.apiKey === 'YOUR_API_KEY') {
      authReady = Promise.reject(new Error('Firebase config missing. Edit public/firebase-config.js with your project config.'));
      return authReady;
    }
    try {
      if (!firebase.apps.length) firebase.initializeApp(config);
      authInitialized = true;
      authReady = Promise.resolve();
      return authReady;
    } catch (e) {
      authReady = Promise.reject(e);
      return authReady;
    }
  }

  /**
   * Require auth to view a page. If not signed in, redirect to login with return URL.
   * Call after DOM ready. Invokes callback with current user when authenticated.
   */
  function requireAuth(callback) {
    init().then(function () {
      return new Promise(function (resolve, reject) {
        var auth = getAuth();
        var unsubscribe = auth.onAuthStateChanged(function (user) {
          unsubscribe();
          if (user) {
            if (callback) callback(user);
            resolve(user);
          } else {
            var returnUrl = encodeURIComponent(window.location.pathname + window.location.search + window.location.hash);
            window.location.replace('login.html?redirect=' + returnUrl);
            reject(new Error('Not authenticated'));
          }
        });
      });
    }).catch(function (err) {
      if (typeof console !== 'undefined') console.error('Auth init failed', err);
      if (window.location.pathname.indexOf('login.html') === -1)
        window.location.replace('login.html?redirect=' + encodeURIComponent(window.location.pathname + window.location.search + window.location.hash));
      else if (callback) callback(null);
    });
  }

  function signIn(email, password) {
    return init().then(function () {
      return getAuth().signInWithEmailAndPassword(email, password);
    });
  }

  function signUp(email, password) {
    return init().then(function () {
      return getAuth().createUserWithEmailAndPassword(email, password);
    });
  }

  function signOut() {
    var auth = getAuth();
    if (auth) return auth.signOut();
    return Promise.resolve();
  }

  function getCurrentUser() {
    var auth = getAuth();
    return auth ? auth.currentUser : null;
  }

  window.VeloAuth = {
    init: init,
    requireAuth: requireAuth,
    signIn: signIn,
    signUp: signUp,
    signOut: signOut,
    getCurrentUser: getCurrentUser
  };
})();
