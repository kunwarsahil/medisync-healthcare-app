from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field
from dateutil.parser import isoparse

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.doctor_response import DoctorResponse
    from ..models.user_response import UserResponse


T = TypeVar("T", bound="AppointmentResponse")


@_attrs_define
class AppointmentResponse:
    """
    Attributes:
        id (int):
        doctor_id (int):
        patient_id (int):
        slot (datetime.datetime):
        doctor (DoctorResponse | None | Unset):
        patient (None | Unset | UserResponse):
    """

    id: int
    doctor_id: int
    patient_id: int
    slot: datetime.datetime
    doctor: DoctorResponse | None | Unset = UNSET
    patient: None | Unset | UserResponse = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        from ..models.doctor_response import DoctorResponse
        from ..models.user_response import UserResponse

        id = self.id

        doctor_id = self.doctor_id

        patient_id = self.patient_id

        slot = self.slot.isoformat()

        doctor: dict[str, Any] | None | Unset
        if isinstance(self.doctor, Unset):
            doctor = UNSET
        elif isinstance(self.doctor, DoctorResponse):
            doctor = self.doctor.to_dict()
        else:
            doctor = self.doctor

        patient: dict[str, Any] | None | Unset
        if isinstance(self.patient, Unset):
            patient = UNSET
        elif isinstance(self.patient, UserResponse):
            patient = self.patient.to_dict()
        else:
            patient = self.patient

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "id": id,
                "doctor_id": doctor_id,
                "patient_id": patient_id,
                "slot": slot,
            }
        )
        if doctor is not UNSET:
            field_dict["doctor"] = doctor
        if patient is not UNSET:
            field_dict["patient"] = patient

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.doctor_response import DoctorResponse
        from ..models.user_response import UserResponse

        d = dict(src_dict)
        id = d.pop("id")

        doctor_id = d.pop("doctor_id")

        patient_id = d.pop("patient_id")

        slot = isoparse(d.pop("slot"))

        def _parse_doctor(data: object) -> DoctorResponse | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, dict):
                    raise TypeError()
                doctor_type_0 = DoctorResponse.from_dict(data)

                return doctor_type_0
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(DoctorResponse | None | Unset, data)

        doctor = _parse_doctor(d.pop("doctor", UNSET))

        def _parse_patient(data: object) -> None | Unset | UserResponse:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, dict):
                    raise TypeError()
                patient_type_0 = UserResponse.from_dict(data)

                return patient_type_0
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(None | Unset | UserResponse, data)

        patient = _parse_patient(d.pop("patient", UNSET))

        appointment_response = cls(
            id=id,
            doctor_id=doctor_id,
            patient_id=patient_id,
            slot=slot,
            doctor=doctor,
            patient=patient,
        )

        appointment_response.additional_properties = d
        return appointment_response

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
