import jwt
from fastapi import Header, HTTPException, Request
from backend.config import settings
from backend.db.session import async_session
from backend.models.db import ProfileModel
from sqlalchemy.future import select


async def verify_auth_role(
    request: Request,
    authorization: str = Header(None)
) -> str:
    """
    Validates the Supabase bearer token, resolves the user's role
    from the profiles table, and applies RBAC permissions.
    """

    # ==========================================================
    # 1. CHECK AUTHORIZATION HEADER
    # ==========================================================

    if not authorization:
        raise HTTPException(
            status_code=401,
            detail="Authorization credentials are required"
        )

    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Invalid authorization token format. Use 'Bearer <Token>'"
        )

    token = authorization.split(" ", 1)[1].strip()

    if not token:
        raise HTTPException(
            status_code=401,
            detail="Empty authorization token"
        )

    # ==========================================================
    # 2. VERIFY SUPABASE JWT
    # ==========================================================

    try:
        # Read the JWT header without verifying it first.
        # This tells us which signing algorithm Supabase used.
        unverified_header = jwt.get_unverified_header(token)
        algorithm = unverified_header.get("alg")

        # ------------------------------------------------------
        # New Supabase projects:
        # ES256 / RS256 asymmetric signing
        # ------------------------------------------------------

        if algorithm in ["ES256", "RS256"]:

            jwks_url = (
                f"{settings.SUPABASE_URL.rstrip('/')}"
                "/auth/v1/.well-known/jwks.json"
            )

            jwk_client = jwt.PyJWKClient(jwks_url)

            signing_key = jwk_client.get_signing_key_from_jwt(token)

            payload = jwt.decode(
                token,
                signing_key.key,
                algorithms=[algorithm],
                options={
                    "verify_aud": False
                }
            )

        # ------------------------------------------------------
        # Older Supabase projects:
        # HS256 using JWT Secret
        # ------------------------------------------------------

        elif algorithm == "HS256":

            payload = jwt.decode(
                token,
                settings.SUPABASE_JWT_SECRET,
                algorithms=["HS256"],
                options={
                    "verify_aud": False
                }
            )

        else:
            raise HTTPException(
                status_code=401,
                detail=f"Unsupported JWT signing algorithm: {algorithm}"
            )

        # ======================================================
        # 3. EXTRACT USER INFORMATION
        # ======================================================

        user_id = payload.get("sub")
        email = payload.get("email")

        if not user_id:
            raise HTTPException(
                status_code=401,
                detail="Invalid token claims: missing subject identifier"
            )

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired session. Please log in again."
        )

    # ==========================================================
    # 4. LOOK UP USER ROLE FROM SUPABASE DATABASE
    # ==========================================================

    role = "Viewer"

    try:
        async with async_session() as session:

            result = await session.execute(
                select(ProfileModel).where(
                    ProfileModel.id == user_id
                )
            )

            profile = result.scalars().first()

            # --------------------------------------------------
            # Existing profile
            # --------------------------------------------------

            if profile:
                role = profile.role

            # --------------------------------------------------
            # New authenticated user
            # Create profile automatically
            # --------------------------------------------------

            else:

                assigned_role = "Viewer"

                if email:
                    email_lower = email.lower()

                    if "admin" in email_lower:
                        assigned_role = "Admin"

                    elif "operator" in email_lower:
                        assigned_role = "Operator"

                profile = ProfileModel(
                    id=user_id,
                    full_name=(
                        email.split("@")[0]
                        if email
                        else "Command User"
                    ),
                    role=assigned_role
                )

                session.add(profile)

                await session.commit()

                role = assigned_role

    except Exception:
        # If the local DB is not configured/migrated,
        # safely fall back to Viewer.
        if email:

            email_lower = email.lower()

            if "admin" in email_lower:
                role = "Admin"

            elif "operator" in email_lower:
                role = "Operator"

            else:
                role = "Viewer"

        else:
            role = "Viewer"

    # ==========================================================
    # 5. NORMALIZE ROLE
    # ==========================================================

    role_norm = role.capitalize()

    if role_norm == "Analyst":
        role_norm = "Viewer"

    if role_norm not in ["Admin", "Operator", "Viewer"]:
        role_norm = "Viewer"

    # ==========================================================
    # 6. RBAC PERMISSIONS
    # ==========================================================

    # Viewer users are read-only.
    if role_norm == "Viewer" and request.method not in [
        "GET",
        "OPTIONS"
    ]:
        raise HTTPException(
            status_code=403,
            detail=(
                "Forbidden. Viewer role is restricted "
                "to read-only access."
            )
        )

    # ==========================================================
    # 7. ATTACH AUTHENTICATED USER CONTEXT
    # ==========================================================

    request.state.user_id = user_id
    request.state.email = email
    request.state.role = role_norm

    return role_norm