(function () {
  const apiBase = window.location.origin;
  const statTotal = document.getElementById('statTotal');
  const statActive = document.getElementById('statActive');
  const statDelivered = document.getElementById('statDelivered');
  const recentLoadsEl = document.getElementById('recentLoads');

  function statusLabel(s) {
    const labels = { created: 'Created', link_opened: 'Link opened', pickup_confirmed: 'Pickup confirmed', delivered: 'Delivered' };
    return labels[s] || s;
  }

  function formatDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString(undefined, { dateStyle: 'short' });
  }

  fetch(apiBase + '/api/loads')
    .then((r) => r.json())
    .then((data) => {
      const loads = data.loads || [];
      const active = loads.filter((l) => l.status !== 'delivered' && l.status !== 'created');
      const delivered = loads.filter((l) => l.status === 'delivered');

      statTotal.textContent = loads.length;
      statActive.textContent = active.length;
      statDelivered.textContent = delivered.length;

      if (loads.length === 0) {
        recentLoadsEl.innerHTML = '<p style="color: var(--broker-text-muted);">No loads yet. <a href="index.html">Create your first load</a>.</p>';
        return;
      }

      const recent = loads.slice(0, 10);
      recentLoadsEl.innerHTML =
        '<table class="broker-table">' +
        '<thead><tr><th>Load ID</th><th>Pickup</th><th>Delivery</th><th>Status</th><th>Created</th><th></th></tr></thead><tbody>' +
        recent
          .map(
            (l) =>
              '<tr>' +
              '<td>' + escapeHtml(l.loadIdDisplay || l.id.slice(0, 8)) + '</td>' +
              '<td>' + escapeHtml((l.pickupAddress || '—').slice(0, 30)) + '</td>' +
              '<td>' + escapeHtml((l.deliveryAddress || '—').slice(0, 30)) + '</td>' +
              '<td><span class="broker-status ' + l.status + '">' + statusLabel(l.status) + '</span></td>' +
              '<td>' + formatDate(l.createdAt) + '</td>' +
              '<td><a href="track.html#' + encodeURIComponent(l.id) + '">View</a></td>' +
              '</tr>'
          )
          .join('') +
        '</tbody></table>';
    })
    .catch(() => {
      statTotal.textContent = '0';
      statActive.textContent = '0';
      statDelivered.textContent = '0';
      recentLoadsEl.innerHTML = '<p style="color: var(--broker-text-muted);">Could not load data.</p>';
    });

  function escapeHtml(s) {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }
})();
