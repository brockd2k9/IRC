/**
 * Client-side validation and submission for every <form data-form>.
 *  - Accessible inline errors (aria-invalid + described-by error text)
 *  - Honeypot spam trap
 *  - File attachment checks (type, size, count)
 *  - Posts FormData to data-endpoint; when none is configured, says so.
 */
const MAX_FILE_MB = 50;
const MAX_FILES = 8;
const PHONE = '912-548-5957';

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function message(el: Control): string {
  const v = el.validity;
  const label = el.closest('.field')?.querySelector('label')?.textContent?.replace(/\s*\*|\(optional\)/g, '').trim() || 'This field';
  if (v.valueMissing) return `${label} is required.`;
  if (el instanceof HTMLInputElement && el.type === 'email' && (v.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value))) return 'Enter an email address like name@example.com.';
  if (el instanceof HTMLInputElement && el.type === 'tel' && el.value && el.value.replace(/\D/g, '').length < 10) return 'Enter a phone number with area code.';
  if (v.typeMismatch || v.patternMismatch) return `Check the format of ${label.toLowerCase()}.`;
  if (v.tooLong) return `${label} is too long.`;
  if (v.rangeUnderflow || v.rangeOverflow || v.badInput) return `Enter a valid value for ${label.toLowerCase()}.`;
  return '';
}

function validate(el: Control): boolean {
  if (el.type === 'hidden' || el.type === 'file' || el.name === 'company_website') return true;
  const text = message(el);
  const err = el.closest('.field')?.querySelector<HTMLElement>('.error');
  if (text) {
    el.setAttribute('aria-invalid', 'true');
    if (err) err.textContent = text;
    return false;
  }
  el.removeAttribute('aria-invalid');
  if (err) err.textContent = '';
  return true;
}

function setupFiles(form: HTMLFormElement) {
  form.querySelectorAll<HTMLInputElement>('input[type="file"]').forEach((input) => {
    const wrap = input.closest('.drop');
    const list = wrap?.querySelector<HTMLElement>('.filelist');
    const err = wrap?.parentElement?.querySelector<HTMLElement>('.error');
    const clear = wrap?.querySelector<HTMLButtonElement>('[data-clear-files]');
    const render = () => {
      const files = Array.from(input.files ?? []);
      let problem = '';
      if (files.length > MAX_FILES) problem = `Attach up to ${MAX_FILES} files.`;
      const big = files.find((f) => f.size > MAX_FILE_MB * 1024 * 1024);
      if (big) problem = `"${big.name}" is larger than ${MAX_FILE_MB} MB. Send a shorter clip or a link instead.`;
      const wrong = files.find((f) => !/^(image|video)\//.test(f.type));
      if (wrong) problem = `"${wrong.name}" is not a photo or video.`;
      input.dataset.invalid = problem ? 'true' : '';
      if (err) err.textContent = problem;
      if (list) {
        list.innerHTML = '';
        files.forEach((f) => {
          const li = document.createElement('li');
          const name = document.createElement('span');
          name.textContent = f.name;
          const size = document.createElement('span');
          size.className = 'mono';
          size.textContent = `${(f.size / 1024 / 1024).toFixed(1)} MB`;
          li.append(name, size);
          list.append(li);
        });
      }
      if (clear) clear.hidden = files.length === 0;
    };
    input.addEventListener('change', render);
    clear?.addEventListener('click', () => { input.value = ''; render(); });
  });
}

function setStatus(form: HTMLFormElement, state: 'ok' | 'error' | 'offline' | 'busy', text: string) {
  const box = form.querySelector<HTMLElement>('.form__status');
  if (!box) return;
  box.dataset.state = state;
  box.textContent = text;
  if (state !== 'busy') box.focus({ preventScroll: false });
}

function init(form: HTMLFormElement) {
  const controls = () => Array.from(form.elements).filter((e): e is Control => e instanceof HTMLInputElement || e instanceof HTMLSelectElement || e instanceof HTMLTextAreaElement);
  setupFiles(form);

  form.addEventListener('focusout', (e) => {
    const t = e.target;
    if ((t instanceof HTMLInputElement || t instanceof HTMLSelectElement || t instanceof HTMLTextAreaElement) && (t.value || t.hasAttribute('aria-invalid'))) validate(t);
  });
  form.addEventListener('input', (e) => {
    const t = e.target;
    if ((t instanceof HTMLInputElement || t instanceof HTMLSelectElement || t instanceof HTMLTextAreaElement) && t.hasAttribute('aria-invalid')) validate(t);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const invalid = controls().filter((c) => !validate(c));
    const badFile = form.querySelector<HTMLInputElement>('input[type="file"][data-invalid="true"]');
    if (invalid.length || badFile) {
      setStatus(form, 'error', invalid.length ? `Please fix ${invalid.length} ${invalid.length === 1 ? 'field' : 'fields'} above.` : 'Please fix the attachment above.');
      (invalid[0] ?? badFile)?.focus();
      return;
    }
    // Spam trap: real visitors never fill this in.
    if ((form.elements.namedItem('company_website') as HTMLInputElement | null)?.value) return;

    const endpoint = form.dataset.endpoint;
    if (!endpoint) {
      setStatus(form, 'offline', `Everything checks out, but this form is not connected yet, so nothing was sent. Please call ${PHONE}.`);
      return;
    }

    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    const original = button?.textContent ?? '';
    try {
      if (button) { button.disabled = true; button.textContent = 'Sending…'; }
      setStatus(form, 'busy', 'Sending…');
      const res = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      form.reset();
      form.querySelectorAll('.filelist').forEach((l) => (l.innerHTML = ''));
      setStatus(form, 'ok', form.dataset.success || 'Thanks. Your message has been sent and we will be in touch.');
    } catch {
      setStatus(form, 'error', `Something went wrong and your message was not sent. Please try again, or call ${PHONE}.`);
    } finally {
      if (button) { button.disabled = false; button.textContent = original; }
    }
  });
}

document.querySelectorAll<HTMLFormElement>('form[data-form]').forEach(init);

// Prefill from the query string, e.g. /contact/?topic=Order+request&message=…
const params = new URLSearchParams(location.search);
params.forEach((value, key) => {
  const el = document.querySelector<Control>(`form[data-form] [name="${CSS.escape(key)}"]`);
  if (!el || el.type === 'hidden' || el.type === 'file') return;
  if (el instanceof HTMLSelectElement) {
    if (Array.from(el.options).some((o) => o.value === value)) el.value = value;
  } else el.value = value.slice(0, 4000);
});
export {};
