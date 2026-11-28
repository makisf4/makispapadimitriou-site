const contactForm = document.querySelector('.contact-form');
const status = contactForm.querySelector('.contact-status');
const send = contactForm.querySelector('button[type="submit"]');
const endpoint = new URL(contactForm.action);
endpoint.searchParams.set('response', 'json');
const greek = contactForm.elements.language.value === 'el';
const messages = greek ? {
  sending: 'Αποστολή μηνύματος…',
  sent: 'Το μήνυμα στάλθηκε.',
  invalid: 'Έλεγξε τα στοιχεία της φόρμας και δοκίμασε ξανά.',
  retry: 'Η αποστολή δεν ολοκληρώθηκε. Δοκίμασε αργότερα.',
  unknown: 'Δεν ήταν δυνατή η επιβεβαίωση της αποστολής. Το μήνυμά σου παραμένει στη φόρμα.',
} : {
  sending: 'Sending message…',
  sent: 'Your message was sent.',
  invalid: 'Check the form fields and try again.',
  retry: 'Your message could not be sent. Please try again later.',
  unknown: 'Delivery could not be confirmed. Your message is still in the form.',
};

let ready = false;
// Only take over after the endpoint has advertised a readable response.
fetch(endpoint, { credentials: 'omit' }).then(async response => {
  if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
    ready = (await response.json()).protocol === 'contact-v1';
  }
}).catch(() => {});

contactForm.addEventListener('submit', async event => {
  if (!ready) return;
  event.preventDefault();
  if (send.disabled) return;
  const body = new URLSearchParams(new FormData(contactForm));
  send.disabled = true;
  status.textContent = messages.sending;
  try {
    const response = await fetch(endpoint, { method: 'POST', body, credentials: 'omit' });
    if (!response.ok) throw new Error('Contact response unavailable');
    const result = await response.json();
    if (!['sent', 'retry', 'invalid'].includes(result.status)) throw new Error('Unknown contact response');
    status.textContent = messages[result.status];
    if (result.status === 'sent') contactForm.reset();
  } catch {
    status.textContent = messages.unknown;
  } finally {
    send.disabled = false;
  }
});
