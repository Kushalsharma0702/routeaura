import pytest
from sqlalchemy import select

from app.core.config import get_settings
from app.models.user import Role, User
from app.scripts import create_admin

API = "/api/v1"


def test_create_admin_enforces_a_strong_password_and_never_overwrites(db, monkeypatch):
    args = ["--email", "Boss@Example.com", "--name", "Boss"]
    monkeypatch.setenv("ADMIN_PASSWORD", "Short1pw")
    assert create_admin.main(args) == 1
    monkeypatch.setenv("ADMIN_PASSWORD", "a-long-password-42")
    assert create_admin.main(args) == 0
    assert db.scalar(select(User).where(User.email == "boss@example.com")).role == Role.ADMIN
    assert create_admin.main(args) == 1


@pytest.mark.parametrize("allowed,status", [(False, 503), (True, 404)])
def test_production_refuses_simulated_payments_unless_allowed(client, monkeypatch, allowed, status):
    body = {"email": "p@example.com", "password": "Passw0rd123", "full_name": "P"}
    token = client.post(f"{API}/auth/register", json=body).json()["access_token"]
    monkeypatch.setattr(get_settings(), "environment", "production")
    monkeypatch.setattr(get_settings(), "allow_simulated_payments", allowed)
    r = client.post(
        f"{API}/bookings/00000000-0000-0000-0000-000000000000/pay",
        json={"payment_method": "dev_card_ok"},
        headers={"Authorization": f"Bearer {token}", "Idempotency-Key": "k"},
    )
    assert r.status_code == status  # allowed: gets as far as looking up the (missing) booking
