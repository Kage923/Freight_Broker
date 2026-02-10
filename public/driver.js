(function () {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token');
  const apiBase = window.location.origin;

  const $ = (id) => document.getElementById(id);
  const loading = $('loading');
  const app = $('app');
  const invalid = $('invalid');
  const loadInfo = $('loadInfo');
  const messageEl = $('message');
  const btnPickup = $('btnPickup');
  const btnDelivery = $('btnDelivery');
  const statusEl = $('status');

  function showMessage(text, type) {
    messageEl.textContent = text;
    messageEl.className = 'message ' + (type || 'info');
    messageEl.style.display = text ? 'block' : 'none';
  }

  function setStatus(text) {
    statusEl.textContent = text || '';
  }

  function getPosition() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          timestamp: new Date().toISOString(),
        }),
        (err) => reject(err),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
      );
    });
  }

  async function sendEvent(event) {
    const pos = await getPosition();
    const res = await fetch(apiBase + '/api/driver/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token,
        event,
        lat: pos.lat,
        lng: pos.lng,
        timestamp: pos.timestamp,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || res.statusText || 'Request failed');
    }
    return data;
  }

  async function loadDriverState() {
    if (!token) {
      loading.style.display = 'none';
      invalid.style.display = 'block';
      return;
    }
    const res = await fetch(apiBase + '/api/driver/load?token=' + encodeURIComponent(token));
    if (!res.ok) {
      loading.style.display = 'none';
      invalid.style.display = 'block';
      return;
    }
    const data = await res.json();
    loading.style.display = 'none';
    app.style.display = 'block';

    const load = data;
    loadInfo.innerHTML =
      (load.pickupAddress ? `<p><strong>Pickup:</strong> ${escapeHtml(load.pickupAddress)}</p>` : '') +
      (load.deliveryAddress ? `<p><strong>Delivery:</strong> ${escapeHtml(load.deliveryAddress)}</p>` : '');
    btnPickup.disabled = !load.canConfirmPickup;
    btnDelivery.disabled = !load.canConfirmDelivery;
    setStatus('Status: ' + (load.status || '—'));

    // On first open: request location and send "opened" event
    if (load.status === 'created') {
      try {
        showMessage('Getting your location…', 'info');
        await sendEvent('opened');
        showMessage('Location recorded. You can confirm pickup when at the pickup location.', 'success');
        btnPickup.disabled = false;
        setStatus('Status: link_opened');
      } catch (e) {
        showMessage('Could not get location: ' + e.message, 'error');
      }
    }
  }

  btnPickup.addEventListener('click', async () => {
    showMessage('Getting your location…', 'info');
    btnPickup.disabled = true;
    try {
      const result = await sendEvent('pickup');
      showMessage(result.message || 'Pickup confirmed.', 'success');
      setStatus('Status: ' + result.status);
      btnDelivery.disabled = false;
    } catch (e) {
      showMessage(e.message, 'error');
      btnPickup.disabled = true;
    }
  });

  btnDelivery.addEventListener('click', async () => {
    showMessage('Getting your location…', 'info');
    btnDelivery.disabled = true;
    try {
      const result = await sendEvent('delivery');
      showMessage(result.message || 'Delivery confirmed.', 'success');
      setStatus('Status: ' + result.status);
    } catch (e) {
      showMessage(e.message, 'error');
      btnDelivery.disabled = true;
    }
  });

  function escapeHtml(s) {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  loadDriverState();
})();
