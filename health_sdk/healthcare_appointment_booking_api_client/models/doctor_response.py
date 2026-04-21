from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.user_response import UserResponse


T = TypeVar("T", bound="DoctorResponse")


@_attrs_define
class DoctorResponse:
    """
    Attributes:
        id (int):
        name (str):
        specialization (str):
        start_hour (int):
        end_hour (int):
        user_id (int | None | Unset):
        user (None | Unset | UserResponse):
    """

    id: int
    name: str
    specialization: str
    start_hour: int
    end_hour: int
    user_id: int | None | Unset = UNSET
    user: None | Unset | UserResponse = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        from ..models.user_response import UserResponse

        id = self.id

        name = self.name

        specialization = self.specialization

        start_hour = self.start_hour

        end_hour = self.end_hour

        user_id: int | None | Unset
        if isinstance(self.user_id, Unset):
            user_id = UNSET
        else:
            user_id = self.user_id

        user: dict[str, Any] | None | Unset
        if isinstance(self.user, Unset):
            user = UNSET
        elif isinstance(self.user, UserResponse):
            user = self.user.to_dict()
        else:
            user = self.user

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "id": id,
                "name": name,
                "specialization": specialization,
                "start_hour": start_hour,
                "end_hour": end_hour,
            }
        )
        if user_id is not UNSET:
            field_dict["user_id"] = user_id
        if user is not UNSET:
            field_dict["user"] = user

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.user_response import UserResponse

        d = dict(src_dict)
        id = d.pop("id")

        name = d.pop("name")

        specialization = d.pop("specialization")

        start_hour = d.pop("start_hour")

        end_hour = d.pop("end_hour")

        def _parse_user_id(data: object) -> int | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(int | None | Unset, data)

        user_id = _parse_user_id(d.pop("user_id", UNSET))

        def _parse_user(data: object) -> None | Unset | UserResponse:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, dict):
                    raise TypeError()
                user_type_0 = UserResponse.from_dict(data)

                return user_type_0
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(None | Unset | UserResponse, data)

        user = _parse_user(d.pop("user", UNSET))

        doctor_response = cls(
            id=id,
            name=name,
            specialization=specialization,
            start_hour=start_hour,
            end_hour=end_hour,
            user_id=user_id,
            user=user,
        )

        doctor_response.additional_properties = d
        return doctor_response

    @property
    def additional_keys(self) -> list[str]:
        return list(self.additional_properties.keys())

    def __getitem__(self, key: str) -> Any:
        return self.additional_properties[key]

    def __setitem__(self, key: str, value: Any) -> None:
        self.additional_properties[key] = value

    def __delitem__(self, key: str) -> None:
        del self.additional_properties[key]

    def __contains__(self, key: str) -> bool:
        return key in self.additional_properties
