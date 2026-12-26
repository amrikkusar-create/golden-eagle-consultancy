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
  let currentStep = 1;

  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateInput.min = localToday;

  function showStep(step) {
    currentStep = step;
    panels.forEach((panel, index) => panel.classList.toggle('hidden', index !== step - 1));
    document.querySelectorAll('[data-step-indicator]').forEach(item => {
      const number = Number(item.dataset.stepIndicator);
      item.classList.toggle('active', number === step);
      item.classList.toggle('done', number < step);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function validatePanel(panel) {
    const fields = panel.querySelectorAll('input, select');
    for (const field of fields) {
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
    fileName.textContent = screenshotInput.files && screenshotInput.files[0]
      ? screenshotInput.files[0].name
      : 'No file selected';
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!validatePanel(panels[2])) return;
    const data = new FormData(form);
    const date = data.get('appointmentDate');
    const time = data.get('appointmentTime');
    const message = [
      'NEW ONLINE CONSULTATION BOOKING - GOLDEN EAGLE CONSULTANCY',
      '',
      'Name: ' + data.get('fullName'),
      'Mobile: ' + data.get('mobile'),
      'Email: ' + data.get('email'),
      'Consultation About: ' + data.get('consultationTopic'),
      'Preferred Date: ' + date,
      'Preferred Time: ' + time,
      'Consultation Fee: INR 1,999',
      'UPI Transaction ID / UTR: ' + data.get('transactionId'),
      'Payment screenshot selected: ' + (screenshotInput.files[0] ? screenshotInput.files[0].name : 'Not selected'),
      '',
      'I will attach the payment screenshot to this WhatsApp message.',
      'Please verify the payment and confirm my appointment.'
    ].join('\n');
    const whatsappUrl = 'https://wa.me/918847515050?text=' + encodeURIComponent(message);
    const opened = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    if (!opened) window.location.href = whatsappUrl;
    window.setTimeout(() => {
      alert('WhatsApp is opening with your booking details. Please attach your selected payment screenshot in the WhatsApp chat and press Send. Your appointment remains pending until payment and slot availability are verified.');
    }, 300);
  });
})();