package utumishiorg.example.app.route

import io.ktor.server.routing.*
import io.ktor.server.response.*
import kotlinx.serialization.Serializable
import java.time.Instant

@Serializable
data class HealthCheckResponse(
    val status: String = "UP",
    val timestamp: String = Instant.now().toString(),
    val version: String = "1.0.0",
    val services: String = "Hospital Management System",
)

@Serializable
data class DetailedHealthResponse(
    val status: String,
    val timestamp: String,
    val version: String,
    val services: String,
    val database: String,
    val tenants: Int,
)

fun Routing.HealthRoutes() {
    get("/health") {
        call.respond(HealthCheckResponse())
    }

    get("/health/detailed") {
        // In production check actual DB connectivity
        val response = DetailedHealthResponse(
            status = "UP",
            timestamp = Instant.now().toString(),
            version = "1.0.0",
            services = "Hospital Management System",
            database = "Connected", // would check actual connection
            tenants = 1 // would query tenants registry
        )
        call.respond(response)
    }
}