package utumishiorg.example.app.auth

import com.auth0.jwt.JWT
import com.auth0.jwt.algorithms.Algorithm
import com.auth0.jwt.exceptions.JWTVerificationException
import com.auth0.jwt.interfaces.DecodedJWT
import com.auth0.jwt.interfaces.JWTVerifier as Auth0JWTVerifier
import io.ktor.http.auth.HttpAuthHeader
import java.time.Instant

object JwtAuthConfig {
    const val JWT_SECRET = "your-super-secret-jwt-key-change-in-production-min-32-chars"
    const val ISSUER = "hospital-management-system"
    const val AUDIENCE = "hospital-management-frontend"
    const val ACCESS_TOKEN_EXPIRY_MINUTES = 15
    val algorithm: Algorithm = Algorithm.HMAC256(JWT_SECRET)

    val auth0Verifier: Auth0JWTVerifier = JWT.require(algorithm)
        .withIssuer(ISSUER)
        .withAudience(AUDIENCE)
        .build()

    @Suppress("UNUSED_PARAMETER")
    fun getJwtVerifier(): suspend (HttpAuthHeader) -> Auth0JWTVerifier? = { _ ->
        auth0Verifier
    }

    fun verifyToken(token: String): DecodedJWT? {
        return try {
            auth0Verifier.verify(token)
        } catch (e: JWTVerificationException) {
            null
        }
    }

    fun generateAccessToken(tenantId: String, userId: Long, username: String, role: String): String {
        return JWT.create()
            .withIssuer(ISSUER)
            .withAudience(AUDIENCE)
            .withClaim("tenant_id", tenantId)
            .withClaim("user_id", userId)
            .withClaim("username", username)
            .withClaim("role", role)
            .withExpiresAt(Instant.now().plusSeconds(ACCESS_TOKEN_EXPIRY_MINUTES * 60L))
            .sign(algorithm)
    }

    fun generateRefreshToken(tenantId: String, userId: Long): String {
        return JWT.create()
            .withIssuer(ISSUER)
            .withAudience(AUDIENCE)
            .withClaim("tenant_id", tenantId)
            .withClaim("user_id", userId)
            .withClaim("type", "refresh")
            .withExpiresAt(Instant.now().plusSeconds(24 * 60 * 60)) // 24hrs
            .sign(algorithm)
    }
}