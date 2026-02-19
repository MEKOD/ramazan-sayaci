// Consolidated JS for file protocol support

const provinces = [
    "Adana", "Adıyaman", "Afyonkarahisar", "Ağrı", "Amasya", "Ankara", "Antalya", "Artvin", "Aydın", "Balıkesir",
    "Bilecik", "Bingöl", "Bitlis", "Bolu", "Burdur", "Bursa", "Çanakkale", "Çankırı", "Çorum", "Denizli",
    "Diyarbakır", "Edirne", "Elazığ", "Erzincan", "Erzurum", "Eskişehir", "Gaziantep", "Giresun", "Gümüşhane", "Hakkâri",
    "Hatay", "Isparta", "Mersin", "İstanbul", "İzmir", "Kars", "Kastamonu", "Kayseri", "Kırklareli", "Kırşehir",
    "Kocaeli", "Konya", "Kütahya", "Malatya", "Manisa", "Kahramanmaraş", "Mardin", "Muğla", "Muş", "Nevşehir",
    "Niğde", "Ordu", "Rize", "Sakarya", "Samsun", "Siirt", "Sinop", "Sivas", "Tekirdağ", "Tokat",
    "Trabzon", "Tunceli", "Şanlıurfa", "Uşak", "Van", "Yozgat", "Zonguldak", "Aksaray", "Bayburt", "Karaman",
    "Kırıkkale", "Batman", "Şırnak", "Bartın", "Ardahan", "Iğdır", "Yalova", "Karabük", "Kilis", "Osmaniye", "Düzce"
];

// --- API Helper ---
async function fetchPrayerTimes(city, country = 'Turkey') {
    try {
        const today = new Date();
        const dateStr = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
        const url = `https://api.aladhan.com/v1/timingsByCity/${dateStr}?city=${city}&country=${country}&method=13`;

        const response = await fetch(url);
        if (!response.ok) throw new Error('Network response was not ok');

        const data = await response.json();
        return data.data.timings;
    } catch (error) {
        console.error("Error fetching prayer times:", error);
        return null; // Return null on error
    }
}

// --- Time Helper ---
function calculateTimeRemaining(imsakTime, iftarTime) {
    const now = new Date();

    // Parse times (HH:MM)
    const [imsakH, imsakM] = imsakTime.split(':').map(Number);
    const [iftarH, iftarM] = iftarTime.split(':').map(Number);

    const imsakDate = new Date(now);
    imsakDate.setHours(imsakH, imsakM, 0, 0);

    const iftarDate = new Date(now);
    iftarDate.setHours(iftarH, iftarM, 0, 0);

    let targetDate, label, nextPrayer;

    if (now < imsakDate) {
        targetDate = imsakDate;
        label = "SAHUR VAKTİNE";
        nextPrayer = "IMSAK";
    } else if (now >= imsakDate && now < iftarDate) {
        targetDate = iftarDate;
        label = "İFTAR VAKTİNE";
        nextPrayer = "IFTAR";
    } else {
        targetDate = new Date(imsakDate);
        targetDate.setDate(targetDate.getDate() + 1);
        label = "SAHUR VAKTİNE";
        nextPrayer = "IMSAK";
    }

    const diff = targetDate - now;

    if (diff < 0) return { hours: 0, minutes: 0, seconds: 0, label, nextPrayer };

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    return { hours, minutes, seconds, label, nextPrayer };
}

function formatTime(value) {
    return String(value).padStart(2, '0');
}

// --- UI Logic ---
class UI {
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
        } else {
            // Handle error state visually if needed
            this.els.timer.textContent = "HATA";
            this.els.label.textContent = "BAĞLANTI SORUNU";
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
        if (typeof gsap !== 'undefined') {
            if (isLoading) {
                gsap.to(this.els.timer, { opacity: 0.5, duration: 0.3 });
            } else {
                gsap.to(this.els.timer, { opacity: 1, duration: 0.3 });
            }
        }
    }

    animateIntro() {
        if (typeof gsap !== 'undefined') {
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
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    const app = new UI();
    app.init();
});
