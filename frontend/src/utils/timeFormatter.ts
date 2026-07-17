export function timeToHHMMOptionalDDMM(time: string | null): string {
    //console.log(new Date().toLocaleTimeString());
    
    if (!time) return "Invalid time";

    const date = new Date(time);

    if (Number.isNaN(date.getTime())) {
        return "Invalid time";
    }

    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");

    if (isToday(date)) {
        return `${hours}:${minutes}`;
    }

    const day = date.getDate().toString().padStart(2, "0");
    const month = date.toLocaleString("default", { month: "long" });

    return `${day} ${month}`;
}

function isToday(date: Date): boolean {
    const today = new Date();

    return (
        date.getFullYear() === today.getFullYear() &&
        date.getMonth() === today.getMonth() &&
        date.getDate() === today.getDate()
    );
}
