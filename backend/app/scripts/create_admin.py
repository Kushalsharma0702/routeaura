"""Create the first admin account (works in production; seed_dev does not).

    python -m app.scripts.create_admin --email you@example.com --name "Your Name"

The password is prompted for, or read from ADMIN_PASSWORD for unattended use. It is never taken as an argument.
"""

import argparse
import getpass
import os
import sys

from pydantic import ValidationError
from sqlalchemy import select

from app.core.security import hash_password
from app.database.session import get_sessionmaker
from app.models.user import Role, User
from app.schemas.auth import RegisterIn


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Create an admin account")
    ap.add_argument("--email", required=True)
    ap.add_argument("--name", required=True)
    a = ap.parse_args(argv)
    password = os.environ.get("ADMIN_PASSWORD") or getpass.getpass("Password: ")
    try:
        data = RegisterIn(email=a.email, password=password, full_name=a.name)  # same rules as sign-up
    except ValidationError as exc:
        for e in exc.errors():
            print(f"{e['loc'][-1]}: {e['msg']}", file=sys.stderr)
        return 1
    if len(password) < 12:
        print("password: use at least 12 characters for an admin", file=sys.stderr)
        return 1
    email = data.email.lower()
    with get_sessionmaker()() as db:
        if db.scalar(select(User).where(User.email == email)):
            print(f"{email} already exists; an admin can change its role on the Users page", file=sys.stderr)
            return 1
        hashed = hash_password(password)
        db.add(User(email=email, full_name=data.full_name.strip(), role=Role.ADMIN, password_hash=hashed))
        db.commit()
    print(f"created admin {email}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
