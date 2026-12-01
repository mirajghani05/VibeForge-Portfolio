(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  const year = document.getElementById('year');

  if (year) year.textContent = new Date().getFullYear();

  // ============================================================
  // CONTACT CONFIGURATION (REQUIRED BEFORE EMAIL DELIVERY WORKS)
  // ============================================================
  // 1. Ask the site owner for their VERIFIED receiving email address.
  //    Do NOT invent or hardcode a private email in the repo.
  // 2. Create an EmailJS account: https://www.emailjs.com/
  // 3. Add an Email Service (EmailJS dashboard > Email Services).
  //    Connect the verified inbox that should receive messages.
  //    Copy the Service ID.
  // 4. Create an Email Template (EmailJS dashboard > Email Templates).
  //    Set "To Email" to your verified receiving email address.
  //    Use these template variables in the subject/body:
  //      {{from_name}}  - visitor full name
  //      {{reply_to}}   - visitor email address
  //      {{subject}}    - message subject
  //      {{message}}    - message body
  //    Set the EmailJS template "To Email" to mirajghani05@gmail.com.
  //    Recommended template subject: "New Portfolio Contact: {{subject}}"
  //    Recommended template body (copy into EmailJS dashboard):
  //      New message received from your VibeForge portfolio.
  //
  //      Full Name: {{from_name}}
  //      Email Address: {{reply_to}}
  //      Subject: {{subject}}
  //
  //      Message:
  //      {{message}}
  //    Copy the Template ID.
  // 5. Get your Public Key (EmailJS dashboard > Account > General / API Keys).
  //    The public key is safe to use in frontend code. Never expose private keys.
  // 6. Replace the placeholders below and test a real submission.
  //
  // DELIVERY STATUS: Not configured/tested until placeholders are replaced
  // and a real EmailJS test succeeds.
  const CONTACT_CONFIG = {
    receivingEmail: "mirajghani05@gmail.com",
    emailjsPublicKey: "icsSscVhi032swkXa",
    emailjsServiceId: "service_3cd8v7s",
    emailjsTemplateId: "template_xumyurr"
  };

  const isPlaceholder = (value, prefix = 'YOUR_') =>
    typeof value !== 'string' || !value.trim() || value.trim().toUpperCase().startsWith(prefix);

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 12);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (toggle && navLinks) {
    const closeMenu = () => {
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      navLinks.classList.remove('open');
    };

    toggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      toggle.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });

    navLinks.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (e) => {
      if (!navLinks.classList.contains('open')) return;
      if (header && !header.contains(e.target)) closeMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 920) closeMenu();
    });
  }

  // Active nav link on scroll
  const sections = document.querySelectorAll('main section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  const setActiveNav = () => {
    let currentId = '';
    const offset = 120;
    sections.forEach((section) => {
      const top = section.offsetTop - offset;
      if (window.scrollY >= top) currentId = section.getAttribute('id');
    });
    navAnchors.forEach((a) => {
      const href = a.getAttribute('href');
      const isActive = href === `#${currentId}`;
      a.classList.toggle('active', isActive);
      if (isActive) {
        a.setAttribute('aria-current', 'true');
      } else {
        a.removeAttribute('aria-current');
      }
    });
  };
  setActiveNav();
  window.addEventListener('scroll', setActiveNav, { passive: true });

  // Contact: direct email button
  const emailBtn = document.getElementById('email-me-btn');
  const emailConfigNote = document.getElementById('email-config-note');
  const emailConfigured = !isPlaceholder(CONTACT_CONFIG.receivingEmail);

  if (emailBtn) {
    if (emailConfigured) {
      emailBtn.href = `mailto:${CONTACT_CONFIG.receivingEmail}?subject=${encodeURIComponent('Portfolio Inquiry')}`;
      emailBtn.removeAttribute('aria-disabled');
      if (emailConfigNote) {
        emailConfigNote.textContent = 'Opens your default email application.';
        emailConfigNote.classList.add('is-ready');
      }
    } else {
      emailBtn.href = '#contact';
      emailBtn.setAttribute('aria-disabled', 'true');
      emailBtn.addEventListener('click', (e) => {
        if (emailBtn.getAttribute('aria-disabled') === 'true') {
          e.preventDefault();
          if (emailConfigNote) {
            emailConfigNote.textContent = 'Email button not active: add your verified receiving email in script.js (CONTACT_CONFIG.receivingEmail).';
          }
        }
      });
    }
  }

  // Contact form: EmailJS integration
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('form-status');
  const submitBtn = document.getElementById('contact-submit');
  const submitLabel = submitBtn ? submitBtn.querySelector('.btn-label') : null;
  let isSubmitting = false;

  const setStatus = (message, type = '') => {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.className = `form-status${type ? ` is-${type}` : ''}`;
  };

  const setSubmitting = (submitting) => {
    isSubmitting = submitting;
    if (!submitBtn) return;
    submitBtn.disabled = submitting;
    submitBtn.setAttribute('aria-busy', String(submitting));
    if (submitLabel) submitLabel.textContent = submitting ? 'Sending...' : 'Send Message';
  };

  const getField = (id) => form ? form.querySelector(`#${id}`) : null;
  const clearValidity = (field) => {
    if (field) field.removeAttribute('aria-invalid');
  };

  const emailIsValid = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  if (form) {
    ['full-name', 'email-address', 'subject', 'message'].forEach((id) => {
      const field = getField(id);
      if (field) field.addEventListener('input', () => clearValidity(field));
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting) return; // prevent duplicate submissions

      const honeypot = getField('company');
      const nameField = getField('full-name');
      const emailField = getField('email-address');
      const subjectField = getField('subject');
      const messageField = getField('message');

      [nameField, emailField, subjectField, messageField].forEach(clearValidity);

      // Basic spam protection: honeypot should be empty
      if (honeypot && honeypot.value.trim()) {
        form.reset();
        setStatus('Thanks! Your message has been received.', 'success');
        return;
      }

      const name = nameField ? nameField.value.trim() : '';
      const email = emailField ? emailField.value.trim() : '';
      const subject = subjectField ? subjectField.value.trim() : '';
      const message = messageField ? messageField.value.trim() : '';

      let firstInvalid = null;
      if (!name) { nameField?.setAttribute('aria-invalid', 'true'); firstInvalid = firstInvalid || nameField; }
      if (!email) { emailField?.setAttribute('aria-invalid', 'true'); firstInvalid = firstInvalid || emailField; }
      else if (!emailIsValid(email)) { emailField?.setAttribute('aria-invalid', 'true'); firstInvalid = firstInvalid || emailField; }
      if (!subject) { subjectField?.setAttribute('aria-invalid', 'true'); firstInvalid = firstInvalid || subjectField; }
      if (!message) { messageField?.setAttribute('aria-invalid', 'true'); firstInvalid = firstInvalid || messageField; }

      if (firstInvalid) {
        setStatus(
          email && !emailIsValid(email)
            ? 'Please enter a valid email address.'
            : 'Please fill in all required fields.',
          'error'
        );
        firstInvalid.focus();
        return;
      }

      const configMissing = [
        CONTACT_CONFIG.emailjsPublicKey,
        CONTACT_CONFIG.emailjsServiceId,
        CONTACT_CONFIG.emailjsTemplateId,
      ].some((v) => isPlaceholder(v));

      if (configMissing) {
        setStatus('Contact form is not configured yet. Please add your EmailJS public key, service ID, and template ID in script.js.', 'error');
        return;
      }

      if (!window.emailjs || typeof window.emailjs.send !== 'function') {
        setStatus('Email service is unavailable right now. Please try the direct email option or try again later.', 'error');
        return;
      }

      setSubmitting(true);
      setStatus('Sending your message...', 'loading');

      try {
        window.emailjs.init({ publicKey: CONTACT_CONFIG.emailjsPublicKey });
        await window.emailjs.send(
          CONTACT_CONFIG.emailjsServiceId,
          CONTACT_CONFIG.emailjsTemplateId,
          {
            from_name: name,
            reply_to: email,
            subject: subject,
            message: message,
          }
        );
        form.reset();
        [nameField, emailField, subjectField, messageField].forEach(clearValidity);
        setStatus('Message sent successfully! Thank you for reaching out. I will get back to you soon.', 'success');
      } catch (err) {
        console.error('EmailJS send failed:', err);
        setStatus('Sorry, your message could not be sent right now. Please try again later or use the direct email option.', 'error');
      } finally {
        setSubmitting(false);
      }
    });
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = document.querySelectorAll('.reveal');

  if (prefersReduced || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  reveals.forEach((el) => observer.observe(el));
})();