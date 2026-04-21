from http import HTTPStatus
from typing import Any
from urllib.parse import quote

import httpx

from ... import errors
from ...client import AuthenticatedClient, Client
from ...models.doctor_response import DoctorResponse
from ...models.http_validation_error import HTTPValidationError
from ...types import Response


def _get_kwargs(
    doctor_id: int,
) -> dict[str, Any]:
    _kwargs: dict[str, Any] = {
        "method": "get",
        "url": "/doctors/{doctor_id}".format(
            doctor_id=quote(str(doctor_id), safe=""),
        ),
    }

    return _kwargs


def _parse_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> DoctorResponse | HTTPValidationError | None:
    if response.status_code == 200:
        response_200 = DoctorResponse.from_dict(response.json())

        return response_200

    if response.status_code == 422:
        response_422 = HTTPValidationError.from_dict(response.json())

        return response_422

    if client.raise_on_unexpected_status:
        raise errors.UnexpectedStatus(response.status_code, response.content)
    else:
        return None


def _build_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> Response[DoctorResponse | HTTPValidationError]:
    return Response(
        status_code=HTTPStatus(response.status_code),
        content=response.content,
        headers=response.headers,
        parsed=_parse_response(client=client, response=response),
    )


def sync_detailed(
    doctor_id: int,
    *,
    client: AuthenticatedClient,
) -> Response[DoctorResponse | HTTPValidationError]:
    """Get Doctor

     Get a specific doctor by ID. **All authenticated users.**

    Args:
        doctor_id (int):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[DoctorResponse | HTTPValidationError]
    """

    kwargs = _get_kwargs(
        doctor_id=doctor_id,
    )

    response = client.get_httpx_client().request(
        **kwargs,
    )

    return _build_response(client=client, response=response)


def sync(
    doctor_id: int,
    *,
    client: AuthenticatedClient,
) -> DoctorResponse | HTTPValidationError | None:
    """Get Doctor

     Get a specific doctor by ID. **All authenticated users.**

    Args:
        doctor_id (int):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        DoctorResponse | HTTPValidationError
    """

    return sync_detailed(
        doctor_id=doctor_id,
        client=client,
    ).parsed


async def asyncio_detailed(
    doctor_id: int,
    *,
    client: AuthenticatedClient,
) -> Response[DoctorResponse | HTTPValidationError]:
    """Get Doctor

     Get a specific doctor by ID. **All authenticated users.**

    Args:
        doctor_id (int):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[DoctorResponse | HTTPValidationError]
    """

    kwargs = _get_kwargs(
        doctor_id=doctor_id,
    )

    response = await client.get_async_httpx_client().request(**kwargs)

    return _build_response(client=client, response=response)


async def asyncio(
    doctor_id: int,
    *,
    client: AuthenticatedClient,
) -> DoctorResponse | HTTPValidationError | None:
    """Get Doctor

     Get a specific doctor by ID. **All authenticated users.**

    Args:
        doctor_id (int):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        DoctorResponse | HTTPValidationError
    """

    return (
        await asyncio_detailed(
            doctor_id=doctor_id,
            client=client,
        )
    ).parsed
