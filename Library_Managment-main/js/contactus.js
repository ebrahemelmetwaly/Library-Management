const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.15 });
revealEls.forEach(el => io.observe(el));

const messageEl = document.getElementById('message');
const charCount = document.getElementById('charCount');
messageEl.addEventListener('input', () => {
  charCount.textContent = messageEl.value.length;
});

const form = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const btnText = document.getElementById('btnText');
const successBox = document.getElementById('successBox');
const errorBox = document.getElementById('errorBox');

// ملء الإيميل تلقائيًا من المستخدم المسجّل
function prefillEmail() {
  const u = getUser();
  if (u && u.email) document.getElementById('email').value = u.email;
}
prefillEmail();

form.addEventListener('submit', function (e) {
  e.preventDefault();
  e.stopPropagation();

  const phone = document.getElementById('phone');
  if (phone.value.trim() !== '' && !/^01[0-9]{9}$/.test(phone.value.trim())) {
    phone.setCustomValidity('invalid');
  } else {
    phone.setCustomValidity('');
  }

  if (!form.checkValidity()) {
    Array.from(form.elements).forEach(el => {
      if (el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA') {
        el.classList.toggle('is-invalid', !el.checkValidity());
      }
    });
    form.classList.add('was-validated');
    return;
  }

  submitBtn.disabled = true;
  btnText.textContent = 'Sending...';
  successBox.classList.remove('show');
  errorBox.style.display = 'none';

  const payload = {
    name: document.getElementById('name').value.trim(),
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    subject: document.getElementById('subject').value,
    message: messageEl.value.trim()
  };

  // الإرسال للباك اند (الدالة موجودة في js/api.js)
  sendContactMessage(payload)
    .then(() => {
      successBox.classList.add('show');
      form.reset();
      form.classList.remove('was-validated');
      Array.from(form.elements).forEach(el => el.classList.remove('is-invalid'));
      charCount.textContent = '0';
      prefillEmail();
      successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    })
    .catch(err => {
      errorBox.textContent = err.message;
      errorBox.style.display = 'block';
    })
    .finally(() => {
      submitBtn.disabled = false;
      btnText.textContent = 'Send Message';
    });
});

form.querySelectorAll('input, select, textarea').forEach(el => {
  el.addEventListener('input', () => {
    if (form.classList.contains('was-validated')) {
      el.classList.toggle('is-invalid', !el.checkValidity());
    }
  });
});

