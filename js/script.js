// Photo data with captions
const photos = [
    { src: 'asset/aimg1.jpg'},
    { src: 'asset/aimg2.jpg'},
    { src: 'asset/aimg3.jpg'},
    { src: 'asset/aimg4.jpg'},
    { src: 'asset/aimg5.jpg'},
    { src: 'asset/aimg6.jpg'},
    { src: 'asset/aimg7.jpg'},
    { src: 'asset/aimg8.jpg'},
    { src: 'asset/aimg9.jpg'},
    { src: 'asset/aimg10.jpg'},

    { src: 'asset/bimg1.jpg'},
    { src: 'asset/bimg2.jpg'},
    { src: 'asset/bimg3.jpg'},
    { src: 'asset/bimg4.jpg'},
    { src: 'asset/bimg5.jpg'},
    { src: 'asset/bimg6.jpg'},
    { src: 'asset/bimg7.jpg'},
    { src: 'asset/bimg8.jpg'},
    { src: 'asset/bimg9.jpg'},
    { src: 'asset/bimg10.jpg'},

    { src: 'asset/cimg1.jpg'},
    { src: 'asset/cimg2.jpg'},
    { src: 'asset/cimg3.jpg'},
    { src: 'asset/cimg4.jpg'},
    { src: 'asset/cimg5.jpg'},
    { src: 'asset/cimg6.jpg'},
    { src: 'asset/cimg7.jpg'},
    { src: 'asset/cimg8.jpg'},
    { src: 'asset/cimg9.jpg'},
    { src: 'asset/cimg10.jpg'},
    
    { src: 'asset/dimg1.jpg'},
    { src: 'asset/dimg2.jpg'},
    { src: 'asset/dimg3.jpg'},
    { src: 'asset/dimg4.jpg'},
    { src: 'asset/dimg5.jpg'},
    { src: 'asset/dimg6.jpg'}, 
];

// Shuffle photos so they appear in random order on each load (Fisher–Yates)
shuffleArray(photos);

// Global variables
let currentPhotoIndex = 0;
let autoPlayInterval;
let isAutoPlaying = false;
let currentLightboxIndex = 0;
let animationTypes = ['photo-fade-in', 'photo-slide-in', 'photo-zoom-in'];
let currentAnimationIndex = 0;

function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
}

// DOM elements (may be null if sections are removed)
const mainPhoto = document.getElementById('main-photo');
const photoCaption = document.getElementById('photo-caption');
const photoThumbnails = document.getElementById('photo-thumbnails');
const playIcon = document.getElementById('play-icon');
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightbox-image');
const lightboxCaption = document.querySelector('.lightbox-caption');
const backgroundMusic = document.getElementById('background-music');

// Initialize the website
document.addEventListener('DOMContentLoaded', function() {
    initializeWebsite();
    createConfetti();
    setupEventListeners();
    // Initialize gallery only if elements exist
    if (document.getElementById('main-photo') || document.getElementById('photo-thumbnails')) {
        loadPhotos();
        setupMainPhotoClick();
    }
    // Start tribute avatar rotation if present
    startTributeAvatarRotation();
});

function initializeWebsite() {
    // Add smooth scrolling to navigation links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth' });
                updateActiveNavLink(this);
            }
        });
    });

    // Setup mobile menu
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    hamburger.addEventListener('click', function() {
        navMenu.classList.toggle('active');
        hamburger.classList.toggle('active');
    });

    // Close mobile menu when clicking on a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
        });
    });
}

function setupEventListeners() {
    // Ensure background music starts (autoplay fallback)
    if (backgroundMusic) {
        const tryPlay = () => backgroundMusic.play().catch(() => {});
        document.addEventListener('click', tryPlay, { once: true });
        document.addEventListener('keydown', tryPlay, { once: true });
    }

    // Lightbox close
    const lightboxClose = document.querySelector('.lightbox-close');
    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }

    // Close lightbox when clicking outside
    if (lightbox) {
        lightbox.addEventListener('click', function(e) {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }

    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (lightbox && lightbox.style.display === 'block') {
            if (e.key === 'Escape') {
                closeLightbox();
            } else if (e.key === 'ArrowLeft') {
                navigateLightbox(-1);
            } else if (e.key === 'ArrowRight') {
                navigateLightbox(1);
            }
        } else {
            // Gallery navigation with arrow keys
            if (e.key === 'ArrowLeft') {
                previousPhoto();
            } else if (e.key === 'ArrowRight') {
                nextPhoto();
            } else if (e.key === ' ') {
                e.preventDefault();
                toggleAutoPlay();
            }
        }
    });
}

function loadPhotos() {
    // Load main photo
    updateMainPhoto();
    
    // Load thumbnails
    photoThumbnails.innerHTML = '';
    photos.forEach((photo, index) => {
        const thumbnail = document.createElement('div');
        thumbnail.className = 'thumbnail';
        if (index === 0) thumbnail.classList.add('active');
        
        thumbnail.innerHTML = `<img src="${photo.src}" alt="${photo.caption}" loading="lazy">`;
        thumbnail.addEventListener('click', () => selectPhoto(index));
        photoThumbnails.appendChild(thumbnail);
    });
}

function updateMainPhoto() {
    if (mainPhoto && photoCaption) {
        // Add animation class
        const animationClass = animationTypes[currentAnimationIndex];
        mainPhoto.className = `main-photo ${animationClass}`;
        
        // Update photo and caption
        mainPhoto.src = photos[currentPhotoIndex].src;
        photoCaption.textContent = photos[currentPhotoIndex].caption;
        
        // Update active thumbnail
        const thumbnails = document.querySelectorAll('.thumbnail');
        thumbnails.forEach((thumb, index) => {
            thumb.classList.toggle('active', index === currentPhotoIndex);
        });
        
        // Cycle through animation types
        currentAnimationIndex = (currentAnimationIndex + 1) % animationTypes.length;
        
        // Remove animation class after animation completes
        setTimeout(() => {
            mainPhoto.className = 'main-photo';
        }, 800);
    }
}

function selectPhoto(index) {
    if (index !== currentPhotoIndex) {
        currentPhotoIndex = index;
        updateMainPhoto();
        
        // Add bounce animation to clicked thumbnail
        const clickedThumbnail = document.querySelectorAll('.thumbnail')[index];
        clickedThumbnail.classList.add('thumbnail-bounce');
        setTimeout(() => {
            clickedThumbnail.classList.remove('thumbnail-bounce');
        }, 600);
    }
}

function nextPhoto() {
    currentPhotoIndex = (currentPhotoIndex + 1) % photos.length;
    updateMainPhoto();
}

function previousPhoto() {
    currentPhotoIndex = currentPhotoIndex === 0 ? photos.length - 1 : currentPhotoIndex - 1;
    updateMainPhoto();
}

function toggleAutoPlay() {
    if (isAutoPlaying) {
        stopAutoPlay();
    } else {
        startAutoPlay();
    }
}

function startAutoPlay() {
    if (autoPlayInterval) {
        clearInterval(autoPlayInterval);
    }
    isAutoPlaying = true;
    playIcon.className = 'fas fa-pause';
    autoPlayInterval = setInterval(() => {
        nextPhoto();
    }, 3000);
}

function stopAutoPlay() {
    if (autoPlayInterval) {
        clearInterval(autoPlayInterval);
    }
    isAutoPlaying = false;
    playIcon.className = 'fas fa-play';
}

function openLightbox(index) {
    currentLightboxIndex = index;
    lightboxImage.src = photos[index].src;
    lightboxCaption.textContent = photos[index].caption;
    lightbox.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// Add click event to main photo for lightbox
function setupMainPhotoClick() {
    if (mainPhoto) {
        mainPhoto.addEventListener('click', () => openLightbox(currentPhotoIndex));
    }
}

function closeLightbox() {
    lightbox.style.display = 'none';
    document.body.style.overflow = 'auto';
}

function navigateLightbox(direction) {
    currentLightboxIndex += direction;
    if (currentLightboxIndex >= photos.length) {
        currentLightboxIndex = 0;
    } else if (currentLightboxIndex < 0) {
        currentLightboxIndex = photos.length - 1;
    }
    lightboxImage.src = photos[currentLightboxIndex].src;
    lightboxCaption.textContent = photos[currentLightboxIndex].caption;
}

// Removed toggle UI and error banner; music plays automatically

function showSurprise() {
    const surpriseContent = document.getElementById('surprise-content');
    const surpriseBtn = document.querySelector('.surprise-btn');
    
    if (surpriseContent.style.display === 'none') {
        surpriseContent.style.display = 'block';
        surpriseBtn.innerHTML = '<i class="fas fa-gift"></i> Hide Surprise';
        createConfetti();
    } else {
        surpriseContent.style.display = 'none';
        surpriseBtn.innerHTML = '<i class="fas fa-gift"></i> Click for a Surprise!';
    }
}

function createConfetti() {
    const confettiContainer = document.getElementById('confetti-container');
    confettiContainer.innerHTML = '';
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.animationDelay = Math.random() * 3 + 's';
        confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
        confettiContainer.appendChild(confetti);
    }
    
    // Remove confetti after animation
    setTimeout(() => {
        confettiContainer.innerHTML = '';
    }, 5000);
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

function updateActiveNavLink(activeLink) {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => link.classList.remove('active'));
    activeLink.classList.add('active');
}


// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for scroll animations
document.addEventListener('DOMContentLoaded', function() {
    const animatedElements = document.querySelectorAll('.photo-item, .message-card, .section-title');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Add some fun interactive effects
document.addEventListener('mousemove', function(e) {
    const balloons = document.querySelectorAll('.balloon');
    balloons.forEach((balloon, index) => {
        const speed = (index + 1) * 0.02;
        const x = (e.clientX * speed) - 100;
        const y = (e.clientY * speed) - 100;
        balloon.style.transform = `translate(${x}px, ${y}px)`;
    });
});

// Add click effects to buttons
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('btn') || e.target.closest('.btn')) {
        const button = e.target.classList.contains('btn') ? e.target : e.target.closest('.btn');
        button.style.transform = 'scale(0.95)';
        setTimeout(() => {
            button.style.transform = '';
        }, 150);
    }
});

// Preload images for better performance
function preloadImages() {
    photos.forEach(photo => {
        const img = new Image();
        img.src = photo.src;
    });
}

// Initialize image preloading
preloadImages();

// Add loading state
window.addEventListener('load', function() {
    document.body.classList.add('loaded');
    
    // Trigger confetti on page load
    setTimeout(() => {
        createConfetti();
    }, 1000);
});

// Add some Easter eggs
let clickCount = 0;
document.addEventListener('click', function(e) {
    if (e.target.tagName === 'IMG' && e.target.closest('.photo-item')) {
        clickCount++;
        if (clickCount === 10) {
            alert('🎉 You found the Easter egg! You really love looking at these memories! 🎉');
            clickCount = 0;
        }
    }
});

// Add birthday countdown (if it's not the birthday)
function addBirthdayCountdown() {
    const today = new Date();
    const birthday = new Date(today.getFullYear(), 9, 7); // December 25th - adjust as needed
    
    if (today > birthday) {
        birthday.setFullYear(today.getFullYear() + 1);
    }
    
    const timeLeft = birthday - today;
    const daysLeft = Math.ceil(timeLeft / (1000 * 60 * 60 * 24));
    
    if (daysLeft > 0 && daysLeft < 365) {
        const countdownElement = document.createElement('div');
        countdownElement.className = 'countdown';
        countdownElement.innerHTML = `
            <div class="countdown-content">
                <h3>Birthday in ${daysLeft} days!</h3>
                <div class="countdown-animation">🎂</div>
            </div>
        `;
        document.querySelector('.home-content').appendChild(countdownElement);
    }
}

// Initialize countdown
addBirthdayCountdown();

// Tribute avatar rotation
let tributeIndex = 0;
let tributeInterval;
const tributeAvatarImg = document.querySelector('.tribute-avatar img');
const tributeCard = document.querySelector('.tribute-card');
const avatarAnimations = ['avatar-fade', 'avatar-zoom', 'avatar-rotate'];

function setTributePhoto(index) {
    if (!tributeAvatarImg) return;
    const nextSrc = photos[index].src;
    const anim = avatarAnimations[index % avatarAnimations.length];
    // Preload then swap for glitch-free change
    const img = new Image();
    img.onload = () => {
        tributeAvatarImg.className = anim;
        tributeAvatarImg.src = nextSrc;
        if (tributeCard) {
            tributeCard.style.setProperty('--card-bg', `url(${nextSrc})`);
        }
        setTimeout(() => { tributeAvatarImg.className = ''; }, 900);
    };
    img.src = nextSrc;
}

function startTributeAvatarRotation() {
    if (!tributeAvatarImg) return;
    // ensure first image is set to existing src or photos[0]
    if (!tributeAvatarImg.getAttribute('data-initialized')) {
        tributeAvatarImg.setAttribute('data-initialized', 'true');
        // If current src empty, set first photo
        if (!tributeAvatarImg.src || tributeAvatarImg.src === '') {
            tributeAvatarImg.src = photos[0].src;
        }
        // set initial card background
        if (tributeCard) {
            tributeCard.style.setProperty('--card-bg', `url(${tributeAvatarImg.src})`);
        }
    }
    // rotate every 3.5s
    if (tributeInterval) clearInterval(tributeInterval);
    tributeInterval = setInterval(() => {
        if (!photos || photos.length === 0) return;
        tributeIndex = (tributeIndex + 1) % photos.length;
        setTributePhoto(tributeIndex);
    }, 3500);
}

