(function () {
  const apiBase = window.location.origin;
  let map = null;
  let mapMarkers = [];

  const loadListEl = document.getElementById('loadList');
  const detailPlaceholder = document.getElementById('detailPlaceholder');
  const detailPanel = document.getElementById('detailPanel');

  function statusLabel(s) {
    const labels = {
      created: 'Link not opened',
      link_opened: 'Link opened',
      pickup_confirmed: 'Pickup confirmed',
      delivered: 'Delivered',
    };
    return labels[s] || s;
  }

  function formatTime(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' });
  }

  function renderLoadList(loads) {
    if (!loads.length) {
      loadListEl.innerHTML = '<p style="color: var(--broker-text-muted);">No loads yet. <a href="index.html">Create one</a>.</p>';
      return;
    }
    loadListEl.innerHTML = loads
      .map(
        (l) =>
          `<div class="load-card" data-id="${l.id}">
            <div class="id">${escapeHtml(l.loadIdDisplay || l.id.slice(0, 8))}</div>
            <div class="status broker-status ${l.status}">${statusLabel(l.status)}</div>
            ${l.pickupAddress ? `<div style="font-size:0.8rem;color:var(--broker-text-muted);margin-top:0.25rem;">${escapeHtml(l.pickupAddress)}</div>` : ''}
          </div>`
      )
      .join('');
    loadListEl.querySelectorAll('.load-card').forEach((el) => {
      el.addEventListener('click', () => selectLoad(el.dataset.id));
    });
  }

  function selectLoad(id) {
    loadListEl.querySelectorAll('.load-card').forEach((c) => c.classList.toggle('active', c.dataset.id === id));
    detailPlaceholder.style.display = 'none';
    detailPanel.style.display = 'block';
    fetch(apiBase + '/api/loads/' + encodeURIComponent(id))
      .then((r) => r.json())
      .then((load) => renderDetail(load))
      .catch((e) => {
        detailPanel.innerHTML = '<p style="color: var(--broker-text-muted);">Failed to load.</p>';
      });
  }

  function renderDetail(load) {
    const events = [];
    if (load.openedAt) {
      events.push({
        label: 'Link opened',
        when: load.openedAt,
        loc: load.openedLocation ? `GPS: ${load.openedLocation.lat.toFixed(5)}, ${load.openedLocation.lng.toFixed(5)}` : null,
        point: load.openedLocation,
        color: '#58a6ff',
      });
    }
    if (load.pickupConfirmedAt) {
      events.push({
        label: 'Pickup confirmed',
        when: load.pickupConfirmedAt,
        loc: load.pickupLocation ? `GPS: ${load.pickupLocation.lat.toFixed(5)}, ${load.pickupLocation.lng.toFixed(5)}` : null,
        point: load.pickupLocation,
        color: '#d29922',
      });
    }
    if (load.deliveredAt) {
      events.push({
        label: 'Delivery confirmed',
        when: load.deliveredAt,
        loc: load.deliveryLocation ? `GPS: ${load.deliveryLocation.lat.toFixed(5)}, ${load.deliveryLocation.lng.toFixed(5)}` : null,
        point: load.deliveryLocation,
        color: '#3fb950',
      });
    }

    const timelineHtml =
      events.length > 0
        ? events
            .map(
              (e) =>
                `<div class="timeline-item">
                  <span class="when">${formatTime(e.when)}</span>
                  <div>
                    <span class="label">${escapeHtml(e.label)}</span>
                    ${e.loc ? `<div class="loc">${escapeHtml(e.loc)}</div>` : ''}
                  </div>
                </div>`
            )
            .join('')
        : '<p style="color: var(--broker-text-muted);">No proof events yet. Driver must open the secure link and confirm pickup and delivery at the correct locations.</p>';

    detailPanel.innerHTML = `
      <h2>Load ${escapeHtml(load.loadIdDisplay || load.id)}</h2>
      <div class="meta">Created ${formatTime(load.createdAt)} · Status: ${statusLabel(load.status)}</div>
      ${load.pickupAddress ? `<p><strong>Pickup:</strong> ${escapeHtml(load.pickupAddress)}</p>` : ''}
      ${load.deliveryAddress ? `<p><strong>Delivery:</strong> ${escapeHtml(load.deliveryAddress)}</p>` : ''}
      <h3 style="font-size:1rem;margin-top:1.25rem;">Proof of load — Audit trail</h3>
      <p style="font-size:0.85rem;color:var(--broker-text-muted);margin:0.25rem 0 0.75rem;">Verifiable record: link opened and pickup/delivery confirmed with GPS at the right locations. No continuous tracking—just proof at each step so everyone stays accountable.</p>
      <div class="timeline">${timelineHtml}</div>
      <div id="map"></div>
    `;

    // Map: show expected pickup/delivery and actual GPS points
    const points = [
      { lat: load.pickupLat, lng: load.pickupLng, label: 'Pickup (expected)', color: '#8b949e' },
      { lat: load.deliveryLat, lng: load.deliveryLng, label: 'Delivery (expected)', color: '#8b949e' },
    ];
    events.forEach((e) => {
      if (e.point) points.push({ lat: e.point.lat, lng: e.point.lng, label: e.label, color: e.color });
    });

    if (map) map.remove();
    map = null;
    mapMarkers = [];

    if (points.length === 0) {
      document.getElementById('map').innerHTML = '<p style="padding:1rem;color:var(--broker-text-muted);">No locations to show yet.</p>';
      return;
    }

    map = L.map('map').setView([points[0].lat, points[0].lng], 10);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    const bounds = [];
    points.forEach((p) => {
      bounds.push([p.lat, p.lng]);
      const marker = L.circleMarker([p.lat, p.lng], {
        radius: 8,
        fillColor: p.color,
        color: '#fff',
        weight: 2,
        fillOpacity: 0.9,
      })
        .addTo(map)
        .bindTooltip(p.label, { permanent: false });
      mapMarkers.push(marker);
    });
    if (bounds.length > 1) map.fitBounds(bounds, { padding: [20, 20] });
  }

  function escapeHtml(s) {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function refreshList() {
    fetch(apiBase + '/api/loads')
      .then((r) => r.json())
      .then((data) => {
        renderLoadList(data.loads || []);
        const hash = window.location.hash.slice(1);
        if (hash) selectLoad(decodeURIComponent(hash));
      })
      .catch(() => {
        loadListEl.innerHTML = '<p style="color: var(--broker-text-muted);">Could not load list.</p>';
      });
  }

  refreshList();
})();
