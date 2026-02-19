export async function fetchPrayerTimes(city, country = 'Turkey') {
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
        return null;
    }
}
