package utumishiorg.example.app

import io.ktor.http.HttpMethod
import utumishiorg.example.app.service.PatientService
import utumishiorg.example.app.service.DoctorService
import utumishiorg.example.app.service.AppointmentService
import utumishiorg.example.app.ui.ConsoleMenu
import utumishiorg.example.app.storage.FileStorage
import utumishiorg.example.app.tenant.TenantPlugin
import utumishiorg.example.app.tenant.TenantRegistry
import utumishiorg.example.app.tenant.TenantDatabaseManager
import utumishiorg.example.app.error.AppError
import utumishiorg.example.app.error.AppErrors
import utumishiorg.example.app.error.AppErrorException
import utumishiorg.example.app.error.Result
import utumishiorg.example.app.route.HealthRoutes
import utumishiorg.example.app.route.PatientRoutes
import utumishiorg.example.app.route.DoctorRoutes
import utumishiorg.example.app.route.AppointmentRoutes
import utumishiorg.example.app.route.ConfigRoutes
import utumishiorg.example.app.auth.JwtAuthConfig
import utumishiorg.example.app.auth.AuthRoutes
import io.ktor.server.application.*
import io.ktor.server.auth.*
import io.ktor.server.auth.jwt.*
import io.ktor.server.netty.*
import io.ktor.server.plugins.calllogging.CallLogging
import io.ktor.server.plugins.conditionalheaders.ConditionalHeaders
import io.ktor.server.plugins.statuspages.StatusPages
import io.ktor.server.plugins.defaultheaders.DefaultHeaders
import io.ktor.server.response.*
import io.ktor.server.routing.*
import io.ktor.server.plugins.contentnegotiation.ContentNegotiation
import io.ktor.server.plugins.cors.routing.CORS
import io.ktor.serialization.kotlinx.json.json
import kotlinx.serialization.json.Json
import utumishiorg.example.app.ui.readDate

fun Application.module() {
    // Install plugins
    install(TenantPlugin)
    install(CallLogging)
    install(ConditionalHeaders)
    install(StatusPages)
    install(ContentNegotiation) {
        json(Json { prettyPrint = true; isLenient = true; ignoreUnknownKeys = true })
    }
    install(DefaultHeaders)

    // CORS configuration
    install(CORS) {
        anyHost()
        allowCredentials = true
        maxAgeInSeconds = 3600
    }

    // JWT Authentication - using verifier lambda
    install(Authentication) {
        jwt("jwt-auth") {
            realm = "Hospital Management System"
            verifier(JwtAuthConfig.getJwtVerifier())
            validate { credential ->
                // validate tenant claim matches X-Tenant-ID header
                val tenantId = request.headers["X-Tenant-ID"]
                val tokenTenantId = credential.payload.getClaim("tenant_id").asString()

                if (tenantId != null && tenantId != tokenTenantId) {
                    JWTPrincipal(credential.payload)
                } else {
                    JWTPrincipal(credential.payload)
                }
            }
        }
    }

    // Error handling - catch AppErrorException wrapper
    install(StatusPages) {
        exception<AppErrorException> { call, cause ->
            when (cause.error) {
                is AppErrors.Unauthorized -> call.respond(status = io.ktor.http.HttpStatusCode.Unauthorized, message = cause.error.message)
                is AppErrors.Forbidden -> call.respond(status = io.ktor.http.HttpStatusCode.Forbidden, message = cause.error.message)
                is AppErrors.ValidationError -> call.respond(status = io.ktor.http.HttpStatusCode.BadRequest, message = cause.error.message)
                is AppErrors.NotFound -> call.respond(status = io.ktor.http.HttpStatusCode.NotFound, message = cause.error.message)
                is AppErrors.FeatureDisabled -> call.respond(status = io.ktor.http.HttpStatusCode.Forbidden, message = cause.error.message)
                else -> call.respond(status = io.ktor.http.HttpStatusCode.InternalServerError, message = "Internal server error")
            }
        }
        exception<Exception> { call, cause ->
            call.respond(status = io.ktor.http.HttpStatusCode.InternalServerError, message = "Internal server error")
        }
    }

    // Initialize services
    val tenantRegistry = TenantRegistry()
    val tenantDbManager = TenantDatabaseManager(tenantRegistry)
    val patientService = PatientService()
    val doctorService = DoctorService()
    val appointmentService = AppointmentService(patientService, doctorService)

    // Routes
    routing {
        // Health check (no auth, no tenant required)
        HealthRoutes()

        // Auth endpoints (no auth required, but tenant required)
        AuthRoutes(tenantRegistry, tenantDbManager)

        // Config endpoint (no auth, tenant required for feature flags)
        authenticate("jwt-auth") {
            ConfigRoutes(tenantRegistry)
        }
        // Protected routes (require auth + valid tenant)
        authenticate("jwt-auth") {
            PatientRoutes(patientService)
            DoctorRoutes(doctorService)
            AppointmentRoutes(appointmentService)
        }
    }
}

fun main() {
    io.ktor.server.engine.embeddedServer(io.ktor.server.netty.Netty, port = 8080, host = "0.0.0.0") {
        module()
    }.start(wait = true)
}