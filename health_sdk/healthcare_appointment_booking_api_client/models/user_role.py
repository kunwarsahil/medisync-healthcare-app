from enum import Enum


class UserRole(str, Enum):
    ADMIN = "ADMIN"
    DOCTOR = "DOCTOR"
    USER = "USER"

    def __str__(self) -> str:
        return str(self.value)
