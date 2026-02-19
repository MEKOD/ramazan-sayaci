export function calculateTimeRemaining(imsakTime, iftarTime) {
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
        // Before Imsak -> Count to Imsak
        targetDate = imsakDate;
        label = "SAHUR VAKTİNE";
        nextPrayer = "IMSAK";
    } else if (now >= imsakDate && now < iftarDate) {
        // Between Imsak and Iftar -> Count to Iftar
        targetDate = iftarDate;
        label = "İFTAR VAKTİNE";
        nextPrayer = "IFTAR";
    } else {
        // After Iftar -> Count to next day's Imsak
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

export function formatTime(value) {
    return String(value).padStart(2, '0');
}
