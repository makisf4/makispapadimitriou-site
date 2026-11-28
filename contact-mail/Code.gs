const siteRoot = 'https://makispapadimitriou.com';
const dailyMessageLimit = 25;

function jsonResponse(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return jsonResponse({ protocol: 'contact-v1' });
}

function doPost(event) {
  const fields = event?.parameter || {};
  const greek = fields.language === 'el';
  const respond = status => fields.response === 'json'
    ? jsonResponse({ status })
    : contactResponse(greek, status);
  if (fields.website) return respond('sent');

  const name = String(fields.name || '').trim();
  const email = String(fields.email || '').trim();
  const message = String(fields.message || '').trim();
  const replyAddress = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;
  if (!name || name.length > 120 || email.length > 254 || !replyAddress.test(email) ||
      !message || message.length > 5000) {
    return respond('invalid');
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return respond('retry');
  try {
    const properties = PropertiesService.getScriptProperties();
    const recipient = properties.getProperty('CONTACT_RECIPIENT') || Session.getEffectiveUser().getEmail();
    const date = new Date().toISOString().slice(0, 10);
    const sent = properties.getProperty('CONTACT_SENT_DATE') === date
      ? Number(properties.getProperty('CONTACT_SENT_COUNT') || 0)
      : 0;

    if (!recipient || sent >= dailyMessageLimit || MailApp.getRemainingDailyQuota() < 1) {
      return respond('retry');
    }

    MailApp.sendEmail({
      to: recipient,
      replyTo: email,
      subject: 'Νέο μήνυμα από το makispapadimitriou.com',
      body: 'Όνομα: ' + name + '\nEmail: ' + email + '\n\n' + message,
      name: 'Makis Papadimitriou — Website',
    });
    properties.setProperties({
      CONTACT_SENT_DATE: date,
      CONTACT_SENT_COUNT: String(sent + 1),
    });
    return respond('sent');
  } catch (error) {
    console.error('Contact delivery failed.');
    return respond('retry');
  } finally {
    lock.releaseLock();
  }
}

function contactResponse(greek, status) {
  const titles = greek ? {
    sent: 'Το μήνυμα στάλθηκε.',
    invalid: 'Έλεγξε τα στοιχεία της φόρμας και δοκίμασε ξανά.',
    retry: 'Η αποστολή δεν ολοκληρώθηκε. Δοκίμασε ξανά αργότερα.',
  } : {
    sent: 'Your message was sent.',
    invalid: 'Check the form fields and try again.',
    retry: 'Your message could not be sent. Please try again later.',
  };
  const url = siteRoot + (greek ? '/el/contact/' : '/en/contact/');
  const link = greek ? 'Επιστροφή στην επικοινωνία' : 'Back to contact';

  return HtmlService.createHtmlOutput(
    '<!doctype html><html lang="' + (greek ? 'el' : 'en') + '"><head><meta charset="utf-8">' +
    '<style>body{box-sizing:border-box;max-width:44rem;margin:10vh auto;padding:0 1.25rem;' +
    'background:#eeeee5;color:#212a26;font:1rem/1.55 system-ui}h1{font-size:clamp(1.5rem,5vw,2.5rem);' +
    'line-height:1.2}a{color:#365747;text-underline-offset:.2em}</style></head><body><main><h1>' +
    titles[status] + '</h1><p><a target="_top" href="' + url + '">' + link + '</a></p></main></body></html>'
  ).setTitle(greek ? 'Επικοινωνία' : 'Contact').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
