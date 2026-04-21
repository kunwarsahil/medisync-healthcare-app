"""
Backward-compatibility shim — re-exports entities with original names.

The test suite imports ``User, Doctor, Appointment`` from
``app.models.models``, so we alias the new entity classes.
"""
from app.domain.entities import Account as User  # noqa: F401
from app.domain.entities import Physician as Doctor  # noqa: F401
from app.domain.entities import Visit as Appointment  # noqa: F401
