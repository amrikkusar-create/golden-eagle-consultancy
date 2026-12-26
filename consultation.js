(() => {
  const form = document.getElementById('consultation-form');
  if (!form) return;
  const panels = [
    document.getElementById('appointment-panel'),
    document.getElementById('payment-panel'),
    document.getElementById('submit-panel')
  ];
  const dateInput = document.getElementById('appointment-date');
  const screenshotInput = document.getElementById('payment-screenshot');
  const fileName = document.getElementById('file-name');
  const submitButton = document.getElementById('submit-booking');
  const successPanel = document.getElementById('success-panel');

  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateInput.min = localToday;

  function showStep(step) {
    panels.forEach((panel, index) => panel.classList.toggle('hidden', index !== step - 1));
    document.querySelectorAll('[data-step-indicator]').forEach(item => {
      const number = Number(item.dataset.stepIndicator);
      item.classList.toggle('active', number === step);
      item.classList.toggle('done', number < step);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function validatePanel(panel) {
    for (const field of panel.querySelectorAll('input, select')) {
      if (!field.checkValidity()) {
        field.reportValidity();
        field.focus();
        return false;
      }
    }
    return true;
  }

  document.getElementById('continue-payment').addEventListener('click', () => {
    if (validatePanel(panels[0])) showStep(2);
  });
  document.getElementById('back-appointment').addEventListener('click', () => showStep(1));
  document.getElementById('continue-submit').addEventListener('click', () => showStep(3));
  document.getElementById('back-payment').addEventListener('click', () => showStep(2));

  screenshotInput.addEventListener('change', () => {
    fileName.textContent = screenshotInput.files && screenshotInput.files[0] ? screenshotInput.files[0].name : 'No file selected';
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!validatePanel(panels[2])) return;
    const data = new FormData(form);
    submitButton.disabled = true;
    submitButton.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
    try {
      const response = await fetch('/api/bookings', { method: 'POST', body: data });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'We could not submit your request. Please try again.');
      form.classList.add('hidden');
      successPanel.classList.remove('hidden');
      document.querySelector('.steps').classList.add('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      alert(error.message || 'Unable to submit your booking. Please contact us on WhatsApp.');
      submitButton.disabled = false;
      submitButton.innerHTML = 'Submit Booking <i class="fa-solid fa-arrow-right"></i>';
    }
  });
})();