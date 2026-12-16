(function () {
  'use strict';

  var WHATSAPP_NUMBER = '527716666184';

  /**
   * Controla la barra de navegación al hacer scroll y el indicador de progreso.
   */
  function initNavAndProgress() {
    var nav = document.getElementById('nav');
    var progress = document.getElementById('scrollProgress');

    function updateOnScroll() {
      var scrollTop = window.scrollY || window.pageYOffset || 0;
      if (nav) {
        nav.classList.toggle('scrolled', scrollTop > 50);
      }
      if (progress) {
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
        progress.style.width = ratio.toFixed(2) + '%';
      }
    }

    window.addEventListener('scroll', updateOnScroll, { passive: true });
    window.addEventListener('resize', updateOnScroll, { passive: true });
    updateOnScroll();
  }

  /**
   * Inicializa el carrusel hero de 3 fotografías reales sincronizado con los textos.
   */
  function initHeroSlider() {
    var hero = document.getElementById('hero');
    var slides = Array.prototype.slice.call(document.querySelectorAll('.hero-slide'));
    var syncItems = Array.prototype.slice.call(document.querySelectorAll('.hero-sync-item'));

    if (!slides.length) return;

    var current = 0;
    var timerId = null;
    var touchStartX = null;

    function goToSlide(index) {
      current = (index + slides.length) % slides.length;

      slides.forEach(function (slide, idx) {
        slide.classList.toggle('is-active', idx === current);
      });

      syncItems.forEach(function (item, idx) {
        item.classList.toggle('is-active', idx === current);
      });
    }

    function stopAuto() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function startAuto() {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }
      stopAuto();
      timerId = setInterval(function () {
        goToSlide(current + 1);
      }, 4200);
    }

    if (hero) {
      hero.addEventListener('mouseenter', stopAuto);
      hero.addEventListener('mouseleave', startAuto);

      hero.addEventListener(
        'touchstart',
        function (event) {
          if (event.touches && event.touches.length) {
            touchStartX = event.touches[0].clientX;
          }
        },
        { passive: true }
      );

      hero.addEventListener(
        'touchend',
        function (event) {
          if (touchStartX === null || !event.changedTouches || !event.changedTouches.length) return;
          var dx = event.changedTouches[0].clientX - touchStartX;
          touchStartX = null;
          if (Math.abs(dx) > 45) {
            goToSlide(dx < 0 ? current + 1 : current - 1);
            startAuto();
          }
        },
        { passive: true }
      );
    }

    goToSlide(0);
    startAuto();
  }

  /**
   * Preselecciona el asunto en el formulario al pulsar un área de práctica.
   */
  function initPracticeSelection() {
    var asuntoSelect = document.getElementById('asunto');
    if (!asuntoSelect) return;

    document.querySelectorAll('[data-select-asunto]').forEach(function (link) {
      link.addEventListener('click', function () {
        var value = link.getAttribute('data-select-asunto');
        if (value) {
          asuntoSelect.value = value;
        }
      });
    });
  }

  /**
   * Valida el formulario de contacto y abre WhatsApp con los datos ingresados.
   */
  function initConsultationForm() {
    var form = document.getElementById('consulta-form');
    var feedback = document.getElementById('form-feedback');
    if (!form || !feedback) return;

    var nombreInput = document.getElementById('nombre');
    var telefonoInput = document.getElementById('telefono');
    var asuntoInput = document.getElementById('asunto');
    var mensajeInput = document.getElementById('mensaje');

    function clearErrors() {
      [nombreInput, telefonoInput].forEach(function (input) {
        if (input) {
          input.classList.remove('field-invalid');
          input.removeAttribute('aria-invalid');
        }
      });
    }

    function showFeedback(message, isError, whatsappUrl) {
      feedback.textContent = '';
      feedback.classList.remove('is-hidden', 'is-error');
      if (isError) {
        feedback.classList.add('is-error');
      }

      feedback.appendChild(document.createTextNode(message));

      if (whatsappUrl) {
        feedback.appendChild(document.createTextNode(' '));
        var link = document.createElement('a');
        link.href = whatsappUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Abrir mensaje en WhatsApp →';
        feedback.appendChild(link);
      }
    }

    [nombreInput, telefonoInput].forEach(function (input) {
      if (!input) return;
      input.addEventListener('input', function () {
        input.classList.remove('field-invalid');
        input.removeAttribute('aria-invalid');
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      clearErrors();

      var nombre = nombreInput ? nombreInput.value.trim() : '';
      var telefono = telefonoInput ? telefonoInput.value.trim() : '';
      var asunto = asuntoInput ? asuntoInput.value.trim() : 'Derecho Penal';
      var mensaje = mensajeInput ? mensajeInput.value.trim() : '';

      if (!nombre) {
        if (nombreInput) {
          nombreInput.classList.add('field-invalid');
          nombreInput.setAttribute('aria-invalid', 'true');
          nombreInput.focus();
        }
        showFeedback('Por favor ingresa tu nombre completo para preparar la consulta.', true);
        return;
      }

      var digitsOnly = telefono.replace(/\D/g, '');
      if (digitsOnly.length < 7) {
        if (telefonoInput) {
          telefonoInput.classList.add('field-invalid');
          telefonoInput.setAttribute('aria-invalid', 'true');
          telefonoInput.focus();
        }
        showFeedback('Por favor ingresa un número de teléfono o WhatsApp válido (mínimo 7 dígitos).', true);
        return;
      }

      var lines = [
        'Hola, solicito una orientación penal con Corporativo Jurídico UA LEX.',
        '',
        '*Nombre:* ' + nombre,
        '*Teléfono:* ' + telefono,
        '*Asunto:* ' + asunto
      ];

      if (mensaje) {
        lines.push('*Descripción:* ' + mensaje);
      }

      var whatsappUrl = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
      var popup = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

      if (popup) {
        showFeedback(
          'Consulta preparada para ' + nombre + ' (' + asunto + '). Si WhatsApp no se abrió automáticamente:',
          false,
          whatsappUrl
        );
      } else {
        showFeedback(
          'Tu consulta para ' + nombre + ' (' + asunto + ') está lista:',
          false,
          whatsappUrl
        );
      }

      form.reset();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNavAndProgress();
    initHeroSlider();
    initPracticeSelection();
    initConsultationForm();
  });
})();

/* UA LEX: logo transparente en barra blanca + carrusel a pantalla completa tipo Girtor. */
(function () {
  var logo = document.querySelector('.brand-logo');
  if (logo) {
    logo.onload = function () { logo.classList.add('ua-logo-listo'); };
    logo.alt = 'Corporativo Jurídico UA LEX';
    logo.src = 'img/logo-ua-lex-sin-fondo.webp';
    if (logo.complete && logo.naturalWidth) logo.classList.add('ua-logo-listo');
  }

  var hero = document.getElementById('hero');
  var heroContainer = hero ? hero.querySelector('.hero-container') : null;
  if (!hero || !heroContainer || hero.querySelector('.ua-fullscreen-slider')) return;

  var fotos = [
    ['img/carrusel-balanza.webp', 'Balanza de la justicia en un despacho jurídico'],
    ['img/carrusel-contrato.webp', 'Firma de documentos legales en el despacho'],
    ['img/carrusel-cuero.webp', 'Libros jurídicos de consulta profesional']
  ];

  var slider = document.createElement('div');
  slider.className = 'hero-slider ua-fullscreen-slider';
  slider.setAttribute('aria-roledescription', 'carousel');
  slider.setAttribute('aria-label', 'Fotografías de Corporativo Jurídico UA LEX');

  fotos.forEach(function (foto, i) {
    var slide = document.createElement('div');
    slide.className = 'hero-slide' + (i === 0 ? ' is-active' : '');
    var imagen = document.createElement('img');
    imagen.src = foto[0];
    imagen.alt = foto[1];
    imagen.loading = i === 0 ? 'eager' : 'lazy';
    slide.appendChild(imagen);
    slider.appendChild(slide);
  });

  var vignette = document.createElement('div');
  vignette.className = 'hero-vignette ua-fullscreen-vignette';
  vignette.setAttribute('aria-hidden', 'true');

  hero.insertBefore(slider, heroContainer);
  hero.insertBefore(vignette, heroContainer);
})();
