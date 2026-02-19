import { provinces } from './data.js';
import { fetchPrayerTimes } from './api.js';
import { calculateTimeRemaining, formatTime } from './time.js';

export class UI {
    constructor() {
        this.els = {
            citySelect: document.getElementById('citySelect'),
            timer: document.getElementById('timer'),
            label: document.getElementById('label'),
            imsakTime: document.getElementById('imsakTime'),
            iftarTime: document.getElementById('iftarTime'),
            card: document.querySelector('.glass-card'),
            loadingOverlay: document.getElementById('loadingOverlay')
        };

        this.currentCity = localStorage.getItem('selectedCity') || 'İstanbul';
        this.prayerTimes = null;
        this.interval = null;
    }

    async init() {
        this.populateCities();
        this.els.citySelect.value = this.currentCity;

        // Initial Fetch
        await this.updateData(this.currentCity);

        // Event Listeners
        this.els.citySelect.addEventListener('change', (e) => {
            this.currentCity = e.target.value;
            localStorage.setItem('selectedCity', this.currentCity);
            this.updateData(this.currentCity);
        });

        // Start Timer Interval
        this.startTimer();

        // Intro Animation
        this.animateIntro();
    }

    populateCities() {
        // Sort provinces alphabetically for better UX
        const sortedProvinces = [...provinces].sort((a, b) => a.localeCompare(b, 'tr'));

        sortedProvinces.forEach(city => {
            const option = document.createElement('option');
            option.value = city;
            option.textContent = city;
            this.els.citySelect.appendChild(option);
        });
    }

    async updateData(city) {
        this.showLoading(true);
        const timings = await fetchPrayerTimes(city);
        if (timings) {
            this.prayerTimes = timings;
            this.els.imsakTime.textContent = timings.Fajr.split(' ')[0];
            this.els.iftarTime.textContent = timings.Maghrib.split(' ')[0];
            this.updateTimerDisplay(); // Immediate update
        }
        this.showLoading(false);
    }

    startTimer() {
        if (this.interval) clearInterval(this.interval);
        this.interval = setInterval(() => this.updateTimerDisplay(), 1000);
    }

    updateTimerDisplay() {
        if (!this.prayerTimes) return;

        const { hours, minutes, seconds, label } = calculateTimeRemaining(
            this.prayerTimes.Fajr.split(' ')[0],
            this.prayerTimes.Maghrib.split(' ')[0]
        );

        this.els.label.textContent = label;
        this.els.timer.textContent =
            `${formatTime(hours)}:${formatTime(minutes)}:${formatTime(seconds)}`;
    }

    showLoading(isLoading) {
        if (isLoading) {
            gsap.to(this.els.timer, { opacity: 0.5, duration: 0.3 });
        } else {
            gsap.to(this.els.timer, { opacity: 1, duration: 0.3 });
        }
    }

    animateIntro() {
        const tl = gsap.timeline();

        tl.from(this.els.card, {
            y: 30,
            opacity: 0,
            duration: 1,
            ease: "power3.out"
        })
            .from(".timer-display", {
                scale: 0.8,
                opacity: 0,
                duration: 0.8,
                ease: "back.out(1.7)"
            }, "-=0.5")
            .from(".info-item", {
                y: 20,
                opacity: 0,
                duration: 0.5,
                stagger: 0.1
            }, "-=0.3")
            .from(".social-footer", {
                opacity: 0,
                duration: 1
            }, "-=0.3");
    }
}
