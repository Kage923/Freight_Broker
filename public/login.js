(function () {
  var formSignIn = document.getElementById('formSignIn');
  var formSignUp = document.getElementById('formSignUp');
  var signinError = document.getElementById('signinError');
  var signupError = document.getElementById('signupError');
  var configWarning = document.getElementById('configWarning');
  var tabs = document.querySelectorAll('.auth-tab');
  var panelSignIn = document.getElementById('panelSignIn');
  var panelSignUp = document.getElementById('panelSignUp');

  function getRedirectUrl() {
    var params = new URLSearchParams(window.location.search);
    var redirect = params.get('redirect');
    if (redirect && redirect.startsWith('/')) redirect = redirect.slice(1);
    return redirect || 'dashboard.html';
  }

  VeloAuth.init().then(function () {
    // If already signed in, go to redirect
    if (VeloAuth.getCurrentUser()) {
      window.location.replace(getRedirectUrl());
      return;
    }
  }).catch(function () {
    configWarning.style.display = 'block';
  });

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var t = tab.getAttribute('data-tab');
      tabs.forEach(function (x) { x.classList.remove('active'); });
      panelSignIn.classList.remove('active');
      panelSignUp.classList.remove('active');
      tab.classList.add('active');
      if (t === 'signin') panelSignIn.classList.add('active');
      else panelSignUp.classList.add('active');
      signinError.style.display = 'none';
      signupError.style.display = 'none';
    });
  });

  formSignIn.addEventListener('submit', function (e) {
    e.preventDefault();
    signinError.style.display = 'none';
    var email = document.getElementById('signinEmail').value.trim();
    var password = document.getElementById('signinPassword').value;
    VeloAuth.signIn(email, password)
      .then(function () {
        window.location.replace(getRedirectUrl());
      })
      .catch(function (err) {
        signinError.textContent = err.message || 'Sign in failed';
        signinError.style.display = 'block';
      });
  });

  formSignUp.addEventListener('submit', function (e) {
    e.preventDefault();
    signupError.style.display = 'none';
    var email = document.getElementById('signupEmail').value.trim();
    var password = document.getElementById('signupPassword').value;
    VeloAuth.signUp(email, password)
      .then(function () {
        window.location.replace(getRedirectUrl());
      })
      .catch(function (err) {
        signupError.textContent = err.message || 'Create account failed';
        signupError.style.display = 'block';
      });
  });
})();
