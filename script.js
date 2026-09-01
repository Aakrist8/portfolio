document.addEventListener('DOMContentLoaded', () => {

  // =========================
  // Mobile Hamburger Menu
  // =========================

  const hamburgerBtn = document.getElementById('hamburger-btn');
  const navMenu = document.getElementById('nav-menu');

  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener('click', () => {
      const isExpanded =
        hamburgerBtn.getAttribute('aria-expanded') === 'true';

      hamburgerBtn.setAttribute(
        'aria-expanded',
        String(!isExpanded)
      );

      navMenu.classList.toggle('is-active');
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('is-active');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }


  // =========================
  // Scroll Reveal Animation
  // =========================

  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.fade-in-element').forEach(element => {
    observer.observe(element);
  });


  // =========================
  // Contact Form
  // =========================

  const portfolioForm =
    document.getElementById('portfolio-form');

  if (portfolioForm) {
    portfolioForm.addEventListener('submit', event => {
      event.preventDefault();

      alert('Thank you! Your message has been recorded.');

      portfolioForm.reset();
    });
  }


  // =========================
  // 4 PHOTO CAROUSEL
  // =========================

  const portfolioPhotos = [
    'image1.jpg',
    'image2.jpg',
    'image3.jpg',
  ];

  const carouselImg =
    document.getElementById('carousel-img');

  const carouselDots =
    document.querySelectorAll('#carousel-dots .dot');

  let photoIndex = 0;

  if (carouselImg) {

    function showPhoto(index) {

      photoIndex = index;

      // Fade out
      carouselImg.classList.add('fade-out');

      setTimeout(() => {

        // Change image
        carouselImg.src = portfolioPhotos[photoIndex];

        // Fade in
        carouselImg.classList.remove('fade-out');

        // Update dots
        carouselDots.forEach((dot, i) => {
          dot.classList.toggle(
            'active',
            i === photoIndex
          );
        });

      }, 400);
    }


    // Automatic loop
    setInterval(() => {

      const nextIndex =
        (photoIndex + 1) % portfolioPhotos.length;

      showPhoto(nextIndex);

    }, 4000);


    // Dot buttons
    carouselDots.forEach((dot, index) => {

      dot.addEventListener('click', () => {
        showPhoto(index);
      });

    });

  }

});
