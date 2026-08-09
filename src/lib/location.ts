export interface LatLng {
  lat: number
  lng: number
}

const cityCoords: Record<string, LatLng> = {
  Nairobi: { lat: -1.2921, lng: 36.8219 },
  Mombasa: { lat: -4.0435, lng: 39.6682 },
  Nakuru: { lat: -0.3031, lng: 36.08 },
  Eldoret: { lat: 0.5143, lng: 35.2698 },
  Kisumu: { lat: -0.0917, lng: 34.768 },
  Thika: { lat: -1.0333, lng: 37.0833 },
  Machakos: { lat: -1.5177, lng: 37.2634 },
  Kampala: { lat: 0.3476, lng: 32.5825 },
  Entebbe: { lat: 0.0645, lng: 32.4792 },
  Jinja: { lat: 0.4244, lng: 33.2042 },
  Mbale: { lat: 1.0784, lng: 34.175 },
  Gulu: { lat: 2.775, lng: 32.2986 },
  Mbarara: { lat: -0.6072, lng: 30.6545 },
  Busitema: { lat: 0.5361, lng: 33.9922 },
  'Dar es Salaam': { lat: -6.7924, lng: 39.2083 },
  Arusha: { lat: -3.3869, lng: 36.683 },
  Dodoma: { lat: -6.163, lng: 35.7516 },
  Mwanza: { lat: -2.5164, lng: 32.9174 },
  Moshi: { lat: -3.3343, lng: 37.3404 },
  Morogoro: { lat: -6.8217, lng: 37.6636 },
  Iringa: { lat: -7.7675, lng: 35.6958 },
  'Zanzibar City': { lat: -6.1616, lng: 39.1993 },
  Kigali: { lat: -1.9441, lng: 30.0619 },
  Huye: { lat: -2.5957, lng: 29.7519 },
  Musanze: { lat: -1.5, lng: 29.63 },
  Bujumbura: { lat: -3.3614, lng: 29.3599 },
  Gitega: { lat: -3.4264, lng: 29.9306 },
  Kinshasa: { lat: -4.4419, lng: 15.2663 },
  Lubumbashi: { lat: -11.6626, lng: 27.4797 },
  Goma: { lat: -1.6786, lng: 29.2236 },
  Bukavu: { lat: -2.4908, lng: 28.8469 },
  Kisangani: { lat: 0.5153, lng: 25.191 },
  'Mbuji-Mayi': { lat: -6.136, lng: 23.5898 },
  'Addis Ababa': { lat: 9.032, lng: 38.7469 },
  'Bahir Dar': { lat: 11.5942, lng: 37.39 },
  Gondar: { lat: 12.6056, lng: 37.46 },
  Mekelle: { lat: 13.4967, lng: 39.4753 },
  Hawassa: { lat: 7.0627, lng: 38.4761 },
  'Dire Dawa': { lat: 9.5931, lng: 41.8661 },
  Jimma: { lat: 7.6667, lng: 36.8333 },
  Adama: { lat: 8.5395, lng: 39.2738 },
  Dessie: { lat: 11.1333, lng: 39.6333 },
  Jijiga: { lat: 9.35, lng: 42.8 },
  'Arba Minch': { lat: 6.0333, lng: 37.55 },
  Harar: { lat: 9.3139, lng: 42.1181 },
  'Debre Berhan': { lat: 9.6794, lng: 39.5328 },
  'Wolaita Sodo': { lat: 6.8555, lng: 37.7611 },
  Ambo: { lat: 8.9833, lng: 37.85 },
  'Debre Markos': { lat: 10.35, lng: 37.7333 },
  Dilla: { lat: 6.4103, lng: 38.3117 },
  Axum: { lat: 14.1211, lng: 38.7311 },
  Kombolcha: { lat: 11.0833, lng: 39.7333 },
  Adigrat: { lat: 14.2833, lng: 39.4667 },
  Woldiya: { lat: 11.8333, lng: 39.6 },
  Nekemte: { lat: 9.0833, lng: 36.55 },
  Shashamane: { lat: 7.2, lng: 38.6 },
  Assosa: { lat: 10.0667, lng: 34.5333 },
  Hossana: { lat: 7.55, lng: 37.85 },
  Asella: { lat: 7.9667, lng: 39.1333 },
  Gambela: { lat: 8.25, lng: 34.5833 },
  Semera: { lat: 11.7833, lng: 41.0 },
  'Dembi Dolo': { lat: 8.5333, lng: 34.8 },
  'Mizan Teferi': { lat: 6.9833, lng: 35.5833 },
  Alaba: { lat: 7.4, lng: 38.1 },
  Yirgalem: { lat: 6.75, lng: 38.4 },
  'Debre Tabor': { lat: 11.85, lng: 38.0167 },
  'Bule Hora': { lat: 5.5667, lng: 38.25 },
  Fitche: { lat: 9.7833, lng: 38.7333 },
  Shire: { lat: 14.1, lng: 38.2833 },
  Bonga: { lat: 7.25, lng: 36.2333 },
  'Mekane Selam': { lat: 10.7333, lng: 38.65 },
  Mota: { lat: 11.0833, lng: 37.8833 },
  Gimbi: { lat: 9.1667, lng: 35.8333 },
  Jinka: { lat: 5.65, lng: 36.65 },
  Chiro: { lat: 9.0833, lng: 40.8833 },
  Wukro: { lat: 13.7833, lng: 39.6 },
  Endasilasie: { lat: 14.1, lng: 38.2833 },
  Mojo: { lat: 8.6, lng: 39.1167 },
  Wonji: { lat: 8.45, lng: 39.2667 },
  Batu: { lat: 7.9333, lng: 38.7 },
  'Arsi Negele': { lat: 7.35, lng: 38.6667 },
  Mieso: { lat: 9.2333, lng: 40.75 },
  'Debre Zeit': { lat: 8.75, lng: 38.9833 },
  'Debre Sina': { lat: 9.85, lng: 39.7667 },
  Akobo: { lat: 7.7833, lng: 33.0 },
  Mogadishu: { lat: 2.0469, lng: 45.3182 },
  Hargeisa: { lat: 9.5624, lng: 44.077 },
  Kismayo: { lat: -0.3582, lng: 42.5454 },
  Bosaso: { lat: 11.2842, lng: 49.1833 },
  Baidoa: { lat: 3.1167, lng: 43.65 },
  Garowe: { lat: 8.4022, lng: 48.4864 },
  Juba: { lat: 4.8594, lng: 31.5713 },
  Wau: { lat: 7.7, lng: 27.9889 },
  Malakal: { lat: 9.5333, lng: 31.65 },
  'Djibouti City': { lat: 11.5721, lng: 43.1456 },
  Asmara: { lat: 15.3229, lng: 38.9251 },
  Keren: { lat: 15.7778, lng: 38.4511 },
  Bangui: { lat: 4.3901, lng: 18.5584 },
}

const countryCoords: Record<string, LatLng> = {
  Kenya: { lat: -1.2921, lng: 36.8219 },
  Tanzania: { lat: -6.7924, lng: 39.2083 },
  Uganda: { lat: 0.3476, lng: 32.5825 },
  Rwanda: { lat: -1.9441, lng: 30.0619 },
  Burundi: { lat: -3.3614, lng: 29.3599 },
  'DR Congo': { lat: -4.4419, lng: 15.2663 },
  'Dem. Rep. of the Congo': { lat: -4.4419, lng: 15.2663 },
  Ethiopia: { lat: 9.032, lng: 38.7469 },
  Somalia: { lat: 2.0469, lng: 45.3182 },
  'South Sudan': { lat: 4.8594, lng: 31.5713 },
  Djibouti: { lat: 11.5721, lng: 43.1456 },
  Eritrea: { lat: 15.3229, lng: 38.9251 },
  'Central African Republic': { lat: 4.3901, lng: 18.5584 },
}

export function getCoordsFor(city: string, country: string): LatLng {
  return cityCoords[city] ?? countryCoords[country] ?? { lat: 0, lng: 0 }
}

export function hasPreciseCoords(city: string, country: string): boolean {
  return Boolean(cityCoords[city] ?? countryCoords[country])
}

export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const sinLat = Math.sin(dLat / 2)
  const sinLng = Math.sin(dLng / 2)
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng
  return Math.round(R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)))
}

export function getCurrentPosition(): Promise<LatLng | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      resolve(null)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null),
      { timeout: 8000, maximumAge: 5 * 60 * 1000 },
    )
  })
}
