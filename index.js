/* ==========================================================================
   WASIVIO AGENCY BEAUTY - Interactive Site Scripts
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // --- Canvas Scroll Sequencing Video Banner ---
    const canvas = document.getElementById('scroll-canvas');
    const ctx = canvas.getContext('2d');
    const heroScrollSection = document.getElementById('hero');
    const loader = document.getElementById('scroll-loader');
    const loadPercentage = document.getElementById('load-percentage');
    const slides = document.querySelectorAll('.hero-slide');
    const scrollIndicator = document.getElementById('scroll-indicator');

    // Dynamic viewport detection: mobile loads 300 frames, desktop loads 240
    const isMobileViewport = window.innerWidth <= 768;
    const totalFrames = isMobileViewport ? 300 : 240;
    const framesFolder = isMobileViewport ? 'images/frames_mobile' : 'images/frames';

    const preloadedImages = [];
    let loadedCount = 0;
    let initialRenderDone = false;
    let currentFrameIndex = 0;

    // Helper to pad numbers (e.g. 1 -> "001")
    const pad = (num, size) => {
        let s = "000" + num;
        return s.substring(s.length - size);
    };

    // Preload frames based on current device screen
    function preloadFrames() {
        for (let i = 1; i <= totalFrames; i++) {
            const img = new Image();
            img.src = `${framesFolder}/ezgif-frame-${pad(i, 3)}.jpg`;
            img.onload = () => {
                loadedCount++;
                const percentage = Math.round((loadedCount / totalFrames) * 100);
                loadPercentage.textContent = `${percentage}%`;

                // Render first frame immediately once loaded
                if (i === 1 && !initialRenderDone) {
                    drawFrame(0);
                    initialRenderDone = true;
                }

                if (loadedCount >= totalFrames) {
                    // Preloading completed
                    setTimeout(() => {
                        loader.classList.add('loaded');
                        // Fade in initial slide
                        document.getElementById('slide-1').classList.add('active');
                    }, 500);
                }
            };
            img.onerror = () => {
                // If loading fails, increment count to not block user screen
                loadedCount++;
                if (loadedCount >= totalFrames) {
                    loader.classList.add('loaded');
                }
            };
            preloadedImages.push(img);
        }
    }

    // Object-fit: cover drawing function for canvas
    function drawFrame(index) {
        if (!preloadedImages[index] || !preloadedImages[index].complete) return;
        
        const img = preloadedImages[index];
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        
        const imgWidth = img.width;
        const imgHeight = img.height;
        
        // Calculate crop bounds (cover logic)
        const canvasRatio = canvasWidth / canvasHeight;
        const imgRatio = imgWidth / imgHeight;
        
        let drawWidth, drawHeight, drawX, drawY;
        
        if (canvasRatio > imgRatio) {
            drawWidth = canvasWidth;
            drawHeight = canvasWidth / imgRatio;
            drawX = 0;
            drawY = (canvasHeight - drawHeight) / 2;
        } else {
            drawWidth = canvasHeight * imgRatio;
            drawHeight = canvasHeight;
            drawX = (canvasWidth - drawWidth) / 2;
            drawY = 0;
        }
        
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);
        ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
        currentFrameIndex = index;
    }

    // Resize canvas to cover screen
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        drawFrame(currentFrameIndex);
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas(); // initial dimensions set
    preloadFrames(); // start preloading

    // Dynamic scroll scroll-sequence calculation
    let lastKnownScrollPosition = 0;
    let ticking = false;

    window.addEventListener('scroll', () => {
        lastKnownScrollPosition = window.scrollY;

        if (!ticking) {
            window.requestAnimationFrame(() => {
                handleHeroScroll(lastKnownScrollPosition);
                ticking = false;
            });
            ticking = true;
        }
    });

    function handleHeroScroll(scrollPos) {
        const rect = heroScrollSection.getBoundingClientRect();
        const sectionHeight = heroScrollSection.scrollHeight;
        const scrollable = sectionHeight - window.innerHeight;
        
        // If user scrolled past the hero section, do nothing
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        
        const scrollFromTop = -rect.top;
        let progress = scrollFromTop / scrollable;
        progress = Math.max(0, Math.min(1, progress));
        
        // Map progress to frame index (0 to 239)
        const frameIndex = Math.min(
            totalFrames - 1,
            Math.floor(progress * totalFrames)
        );
        
        drawFrame(frameIndex);

        // Hide mouse scroll indicator if scrolled past 5% progress
        if (progress > 0.05) {
            scrollIndicator.classList.add('hidden');
        } else {
            scrollIndicator.classList.remove('hidden');
        }

        // Handle Slide opacity transitions based on scroll progress
        updateSlides(progress);
    }

    function updateSlides(progress) {
        slides.forEach(slide => slide.classList.remove('active'));

        if (progress >= 0.0 && progress < 0.26) {
            document.getElementById('slide-1').classList.add('active');
        } else if (progress >= 0.34 && progress < 0.60) {
            document.getElementById('slide-2').classList.add('active');
        } else if (progress >= 0.68 && progress < 0.92) {
            document.getElementById('slide-3').classList.add('active');
        }
    }

    // --- State Variables ---
    const servicesData = {
        hair: [
            { id: "hair-1", name: "Balayage & Color Artistry", price: "₹4,500+" },
            { id: "hair-2", name: "Signature Couture Cut", price: "₹2,500+" }
        ],
        skincare: [
            { id: "skin-1", name: "HydraGlow Infusion Facial", price: "₹3,500" },
            { id: "skin-2", name: "Luminous Collagen Therapy", price: "₹5,500" }
        ],
        makeup: [
            { id: "makeup-1", name: "Editorial & Bridal Makeover", price: "₹8,000+" }
        ],
        spa: [
            { id: "spa-1", name: "Aromatherapy Hot Stone Massage", price: "₹4,000" }
        ]
    };

    // --- Sticky Header Scrolled State ---
    const mainHeader = document.getElementById('main-header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            mainHeader.classList.add('scrolled');
        } else {
            mainHeader.classList.remove('scrolled');
        }
        
        // Dynamic Active Link Highlighting
        highlightNavLink();
    });

    function highlightNavLink() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPos = window.scrollY + 100;
        
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            
            if (scrollPos >= top && scrollPos < top + height) {
                document.querySelectorAll('.nav-link').forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    // --- Mobile Hamburger Menu ---
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    mobileToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        mobileToggle.classList.toggle('active');
        
        // Hamburger bars animation
        const bars = mobileToggle.querySelectorAll('.bar');
        if (navMenu.classList.contains('active')) {
            bars[0].style.transform = 'rotate(45deg) translate(5px, 6px)';
            bars[1].style.opacity = '0';
            bars[2].style.transform = 'rotate(-45deg) translate(5px, -6px)';
        } else {
            bars[0].style.transform = 'none';
            bars[1].style.opacity = '1';
            bars[2].style.transform = 'none';
        }
    });

    // Close menu when clicking on a nav link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                mobileToggle.classList.remove('active');
                const bars = mobileToggle.querySelectorAll('.bar');
                bars[0].style.transform = 'none';
                bars[1].style.opacity = '1';
                bars[2].style.transform = 'none';
            }
        });
    });

    // --- Services Filter System ---
    const tabButtons = document.querySelectorAll('.tab-btn');
    const serviceCards = document.querySelectorAll('.service-card');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Set active button style
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            const filterValue = button.getAttribute('data-filter');
            
            serviceCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                if (filterValue === 'all' || cardCategory === filterValue) {
                    card.classList.remove('hidden');
                    // Add micro-animation fade
                    card.style.animation = 'scaleIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });

    // --- Testimonial Slider ---
    const testimonials = document.querySelectorAll('.testimonial-card');
    const prevBtn = document.getElementById('slider-prev');
    const nextBtn = document.getElementById('slider-next');
    let currentSlide = 0;
    let autoSlideInterval;

    function showTestimonial(index) {
        testimonials.forEach(card => card.classList.remove('active'));
        testimonials[index].classList.add('active');
    }

    function nextTestimonial() {
        currentSlide = (currentSlide + 1) % testimonials.length;
        showTestimonial(currentSlide);
    }

    function prevTestimonial() {
        currentSlide = (currentSlide - 1 + testimonials.length) % testimonials.length;
        showTestimonial(currentSlide);
    }

    // Event listeners for controls
    nextBtn.addEventListener('click', () => {
        nextTestimonial();
        resetAutoSlide();
    });

    prevBtn.addEventListener('click', () => {
        prevTestimonial();
        resetAutoSlide();
    });

    // Auto-sliding interval (6 seconds)
    function startAutoSlide() {
        autoSlideInterval = setInterval(nextTestimonial, 6000);
    }

    function resetAutoSlide() {
        clearInterval(autoSlideInterval);
        startAutoSlide();
    }

    startAutoSlide();

    // --- Toast Notifications Helper ---
    const toastContainer = document.getElementById('toast-container');

    function showToast(message, iconClass = 'fa-solid fa-circle-check') {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `
            <i class="${iconClass} toast-icon"></i>
            <span>${message}</span>
        `;
        
        toastContainer.appendChild(toast);
        
        // Remove toast after animation completes
        setTimeout(() => {
            toast.classList.add('toast-out');
            toast.addEventListener('animationend', () => {
                toast.remove();
            });
        }, 4000);
    }

    // --- Booking Modal State & Dynamic Inputs ---
    const bookingModal = document.getElementById('booking-modal');
    const modalClose = document.getElementById('modal-close');
    const bookingFormReal = document.getElementById('booking-form-real');
    const bookingSuccess = document.getElementById('booking-success');
    const successCloseBtn = document.getElementById('btn-success-close');
    
    const bookingCategory = document.getElementById('booking-category');
    const bookingService = document.getElementById('booking-service');
    const bookingDate = document.getElementById('booking-date');
    const bookingSummaryBox = document.getElementById('booking-summary-box');

    // Prevent booking in the past
    const today = new Date().toISOString().split('T')[0];
    bookingDate.setAttribute('min', today);

    // Populate services selector based on category selected
    bookingCategory.addEventListener('change', () => {
        const selectedCat = bookingCategory.value;
        bookingService.innerHTML = '<option value="">-- Choose Service --</option>';
        
        if (selectedCat && servicesData[selectedCat]) {
            bookingService.disabled = false;
            servicesData[selectedCat].forEach(service => {
                const option = document.createElement('option');
                option.value = service.name;
                option.textContent = `${service.name} (${service.price})`;
                bookingService.appendChild(option);
            });
        } else {
            bookingService.disabled = true;
        }
    });

    // Opening Modal Triggers
    document.body.addEventListener('click', (e) => {
        const trigger = e.target.closest('.btn-book-trigger');
        if (trigger) {
            e.preventDefault();
            
            // Show Modal
            bookingModal.classList.add('active');
            document.body.style.overflow = 'hidden'; // Lock background scroll
            
            // Close mobile menu if active
            if (navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                mobileToggle.classList.remove('active');
                const bars = mobileToggle.querySelectorAll('.bar');
                bars[0].style.transform = 'none';
                bars[1].style.opacity = '1';
                bars[2].style.transform = 'none';
            }
            
            // Pre-select service if clicked from a service card CTA
            const serviceName = trigger.getAttribute('data-service');
            if (serviceName) {
                // Find category of the clicked service
                const card = trigger.closest('.service-card');
                const category = card ? card.getAttribute('data-category') : '';
                
                if (category) {
                    bookingCategory.value = category;
                    // Trigger manual change to populate services list
                    bookingCategory.dispatchEvent(new Event('change'));
                    bookingService.value = serviceName;
                }
            }
        }
    });

    // Closing Modal Logic
    function closeModal() {
        bookingModal.classList.remove('active');
        document.body.style.overflow = 'auto'; // Restore scroll
        
        // Reset modal fields back to form state
        setTimeout(() => {
            bookingSuccess.classList.remove('active');
            bookingFormReal.style.display = 'block';
            bookingFormReal.reset();
            bookingService.disabled = true;
            bookingService.innerHTML = '<option value="">-- Choose Service --</option>';
        }, 450); // wait for scale animation
    }

    modalClose.addEventListener('click', closeModal);
    successCloseBtn.addEventListener('click', closeModal);

    // Close when clicking overlay backdrop
    bookingModal.addEventListener('click', (e) => {
        if (e.target === bookingModal) {
            closeModal();
        }
    });

    // Booking Submission Handling
    bookingFormReal.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const categoryVal = bookingCategory.value;
        const serviceVal = bookingService.value;
        const dateVal = bookingDate.value;
        const timeVal = document.getElementById('booking-time').value;
        const nameVal = document.getElementById('booking-name').value;
        const emailVal = document.getElementById('booking-email').value;
        const phoneVal = document.getElementById('booking-phone').value;

        // Custom validation check
        if (!categoryVal || !serviceVal || !dateVal || !timeVal || !nameVal || !emailVal || !phoneVal) {
            showToast('Please fill in all mandatory fields.', 'fa-solid fa-triangle-exclamation');
            return;
        }

        // Format date beautifully
        const dateObj = new Date(dateVal);
        const formattedDate = dateObj.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        // Fill Booking Summary Details
        bookingSummaryBox.innerHTML = `
            <div class="summary-row">
                <span class="summary-label">Guest Name:</span>
                <span class="summary-val">${nameVal}</span>
            </div>
            <div class="summary-row">
                <span class="summary-label">Service Reserved:</span>
                <span class="summary-val">${serviceVal}</span>
            </div>
            <div class="summary-row">
                <span class="summary-label">Appointment Time:</span>
                <span class="summary-val">${timeVal} PM (${formattedDate})</span>
            </div>
            <div class="summary-row">
                <span class="summary-label">Contact Details:</span>
                <span class="summary-val">${emailVal} / ${phoneVal}</span>
            </div>
        `;

        // Switch modal state to success message
        bookingFormReal.style.display = 'none';
        bookingSuccess.classList.add('active');
        
        // Show Toast
        showToast('Your reservation was submitted successfully!');
    });

    // --- Contact Form Submission ---
    const contactForm = document.getElementById('contact-form');
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const contactName = document.getElementById('contact-name').value;
        
        if (contactName) {
            showToast(`Thank you ${contactName}, we will contact you shortly!`);
            contactForm.reset();
        }
    });

    // --- Newsletter Form Submission ---
    const newsletterForm = document.getElementById('newsletter-form');
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newsEmail = document.getElementById('news-email').value;
        
        if (newsEmail) {
            showToast('Subscribed successfully! Welcome to the elite beauty club.');
            newsletterForm.reset();
        }
    });
});
