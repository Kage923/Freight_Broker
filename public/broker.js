(function () {
  const form = document.getElementById('form');
  const driverLinkInput = document.getElementById('driverLink');
  const copyBtn = document.getElementById('copyBtn');
  const copyFeedback = document.getElementById('copyFeedback');
  const shareBtn = document.getElementById('shareBtn');
  const apiBase = window.location.origin;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const body = {
      loadId: fd.get('loadId')?.trim() || undefined,
      carrier: fd.get('carrier')?.trim() || undefined,
      agreedPrice: fd.get('agreedPrice')?.trim() || undefined,
      pickupDate: fd.get('pickupDate') || undefined,
      deliveryDate: fd.get('deliveryDate') || undefined,
      pickupLat: Number(fd.get('pickupLat')),
      pickupLng: Number(fd.get('pickupLng')),
      deliveryLat: Number(fd.get('deliveryLat')),
      deliveryLng: Number(fd.get('deliveryLng')),
      pickupRadiusMeters: Number(fd.get('pickupRadiusMeters')) || 500,
      deliveryRadiusMeters: Number(fd.get('deliveryRadiusMeters')) || 500,
      expiresInHours: Number(fd.get('expiresInHours')) || 72,
    };
    const pickupAddress = fd.get('pickupAddress')?.trim();
    const deliveryAddress = fd.get('deliveryAddress')?.trim();
    if (pickupAddress) body.pickupAddress = pickupAddress;
    if (deliveryAddress) body.deliveryAddress = deliveryAddress;

    try {
      const res = await fetch(apiBase + '/api/loads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || res.statusText);
      driverLinkInput.value = data.driverLink;
      driverLinkInput.placeholder = '';
      copyFeedback.style.display = 'none';
    } catch (err) {
      alert('Error: ' + err.message);
    }
  });

  copyBtn.addEventListener('click', () => {
    const link = driverLinkInput.value;
    if (!link) return;
    driverLinkInput.select();
    navigator.clipboard.writeText(link).then(() => {
      copyFeedback.style.display = 'block';
      setTimeout(function () {
        copyFeedback.style.display = 'none';
      }, 2000);
    });
  });

  shareBtn.addEventListener('click', () => {
    const link = driverLinkInput.value;
    if (!link) {
      alert('Create the load first to get a link.');
      return;
    }
    const subject = encodeURIComponent('Your secure load link');
    const body = encodeURIComponent('Open this link to confirm pickup and delivery:\n\n' + link);
    window.location.href = 'mailto:?subject=' + subject + '&body=' + body;
  });
})();
