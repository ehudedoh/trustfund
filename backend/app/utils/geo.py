import math


def haversine_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    radius = 6371000.0
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lon2 - lon1)
    a = (
        math.sin(d_phi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(d_lambda / 2) ** 2
    )
    return 2 * radius * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def is_within_geofence(
    latitude: float,
    longitude: float,
    center_lat: float,
    center_lon: float,
    radius_m: int,
) -> tuple[bool, float]:
    distance = haversine_meters(latitude, longitude, center_lat, center_lon)
    return distance <= radius_m, distance
