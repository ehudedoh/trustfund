from app.models.enums import ProofStatus
from app.schemas.proof import ProofOut
from app.schemas.project import ProjectOut
from app.utils.geo import is_within_geofence
from app.utils.hashing import hamming_distance

_IMPORT_SOURCES = {"gallery", "import", "file", "upload"}
_NEAR_DUPLICATE = 5


def collect_blocking_flags(
    proof: ProofOut,
    project: ProjectOut,
    other_proofs: list[dict],
) -> list[str]:
    flags: list[str] = []
    source = (proof.capture_source or "").strip().lower()
    if source in _IMPORT_SOURCES:
        flags.append("imported_capture_declared")
    if "mock" in source or source in {"mock_location", "spoofed"}:
        flags.append("mock_location_declared")

    if (
        proof.latitude is not None
        and proof.longitude is not None
        and project.latitude is not None
        and project.longitude is not None
    ):
        inside, _distance = is_within_geofence(
            proof.latitude,
            proof.longitude,
            project.latitude,
            project.longitude,
            project.geofence_radius_m,
        )
        if not inside:
            flags.append("out_of_geofence")

    for other in other_proofs:
        if str(other.get("id")) == str(proof.id):
            continue
        if other.get("status") == ProofStatus.FAILED.value:
            continue
        if other.get("file_sha256") == proof.file_sha256:
            flags.append("duplicate_sha256")
            break
        other_hash = other.get("perceptual_hash")
        if (
            other_hash
            and proof.perceptual_hash
            and hamming_distance(proof.perceptual_hash, other_hash) <= _NEAR_DUPLICATE
        ):
            flags.append("duplicate_phash")
            break
    return flags
