import { defaultIcon, visitIcon, homeIcon, jobIcon, parkIcon } from "./ui.js";

//gelen parametreye gore icon dondur

export function getNoteIcon(status) {
    switch (status) {
        case "visit":
        return visitIcon
        case "home":
        return homeIcon
        case "job":
        return jobIcon
        case "park":
        return parkIcon
        default:
            return defaultIcon;
    }
}

//tarihi formatla
export const formatDate = (date) => {
    return new Date(date).toLocaleDateString('tr', {
        day: "2-digit",
        month: "long",
        year: "numeric"
    })
}

//status degerine gore ekrana basilacak metin
export const getStatus = (status) => {
    switch (status) {
        case "visit":
        return "ziyaret"
        case "home":
        return "Ev"
        case "job":
        return "Is"
        case "park":
        return "Park yeri"
        default:
            return "Tanimsin";
    }
}

//ayni sorun farkli cozum
export const statusObj = {
    visit: "Ziyaret",
    park: "Park yeri",
    home: "Ev",
    job: "Is"
}