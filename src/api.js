const NOMINATIM = 'https://nominatim.openstreetmap.org'

const OSRM = {
  car:     'https://router.project-osrm.org/route/v1/driving',
  walking: 'https://routing.openstreetmap.de/routed-foot/route/v1/foot',
  bicycle: 'https://routing.openstreetmap.de/routed-bike/route/v1/bike',
}

const sleep = (ms) => new Promise((res) => setTimeout(res, ms))

let lastNominatimCall = 0
async function nominatimThrottle() {
  const now = Date.now()
  const wait = 1100 - (now - lastNominatimCall)
  if (wait > 0) await sleep(wait)
  lastNominatimCall = Date.now()
}

export async function geocode(address) {
  await nominatimThrottle()
  const url = `${NOMINATIM}/search?q=${encodeURIComponent(address)}&format=json&limit=1`
  const res = await fetch(url, {
    headers: {
      'Accept-Language': 'en',
      'User-Agent': 'DistanceCalculatorApp/1.0',
    },
  })
  if (!res.ok) throw new Error(`Nominatim error: ${res.status}`)
  const data = await res.json()
  if (!data.length) throw new Error(`Address not found: "${address}"`)
  return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) }
}

export async function getRoute(oLat, oLon, dLat, dLon, mode = 'car') {
  const server = OSRM[mode] ?? OSRM.car
  const coords = `${oLon},${oLat};${dLon},${dLat}`
  const url = `${server}/${coords}?overview=false`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`OSRM error: ${res.status}`)
  const data = await res.json()
  if (data.code !== 'Ok' || !data.routes?.length) {
    throw new Error('No route found')
  }
  const route = data.routes[0]
  return {
    distance_km: Math.round(route.distance / 100) / 10,
    duration_min: Math.round(route.duration / 60),
  }
}
