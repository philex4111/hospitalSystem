package utumishiorg.example.app.auth

import io.ktor.http.HttpStatusCode
import io.ktor.server.request.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import utumishiorg.example.app.error.AppErrors
import utumishiorg.example.app.tenant.TenantRegistry
import utumishiorg.example.app.tenant.TenantDatabaseManager
import utumishiorg.example.app.tenant.tenantId
import kotlinx.serialization.Serializable

@Serializable
data class LoginRequest(val username: String, val password: String)

@Serializable
data class TokenResponse(
    val accessToken: String,
    val refreshToken: String,
    val tokenType: String = "Bearer",
    val expiresIn: Long = 900
)

@Serializable
data class RefreshRequest(val refreshToken: String)

fun Routing.AuthRoutes(
    tenantRegistry: TenantRegistry,
    tenantDbManager: TenantDatabaseManager
) {
    post("/api/auth/login") {
        val request = call.receive<LoginRequest>()
        val tenantId = call.tenantId()

        // Demo: accept admin/admin123 for master tenant
        if (tenantId == "master" && request.username == "admin" && request.password == "admin123") {
            val accessToken = JwtAuthConfig.generateAccessToken(tenantId, 1, "admin", "ADMIN")
            val refreshToken = JwtAuthConfig.generateRefreshToken(tenantId, 1)
            call.respond(TokenResponse(accessToken = accessToken, refreshToken = refreshToken))
        } else {
            call.respond(HttpStatusCode.Unauthorized, AppErrors.InvalidCredentials())
        }
    }

    post("/api/auth/refresh") {
        val request = call.receive<RefreshRequest>()
        val refreshToken = request.refreshToken

        val decoded = JwtAuthConfig.verifyToken(refreshToken)
            ?: run { call.respond(HttpStatusCode.Unauthorized, AppErrors.TokenExpired()); return@post }

        val tenantId = decoded.getClaim("tenant_id").asString()
        val userId = decoded.getClaim("user_id").asLong()
        val username = decoded.getClaim("username").asString()
        val role = decoded.getClaim("role").asString()

        val newAccessToken = JwtAuthConfig.generateAccessToken(tenantId, userId, username, role)
        val newRefreshToken = JwtAuthConfig.generateRefreshToken(tenantId, userId)

        call.respond(TokenResponse(accessToken = newAccessToken, refreshToken = newRefreshToken))
    }
}