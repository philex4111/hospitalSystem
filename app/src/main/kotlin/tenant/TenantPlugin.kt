package utumishiorg.example.app.tenant

import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.request.*
import io.ktor.server.response.*
import io.ktor.util.*
import org.jetbrains.exposed.sql.Database

val TenantIdKey = AttributeKey<String>("TenantId")
val TenantDbKey = AttributeKey<Database>("TenantDatabase")
val TenantRegistryKey = AttributeKey<TenantRegistry>("TenantRegistry")

class TenantPluginConfig {
    var tenantRegistry: TenantRegistry = TenantRegistry()
    var tenantDatabaseManager: TenantDatabaseManager? = null
}

/**
 * Ktor plugin for multi-tenancy support.
 * Extracts tenant ID from X-Tenant-ID header or subdomain, validates it,
 * and attaches the tenant ID and Exposed Database to the call attributes.
 */
val TenantPlugin = createApplicationPlugin(
    name = "TenantPlugin",
    createConfiguration = ::TenantPluginConfig
) {
    val registry = pluginConfig.tenantRegistry
    val dbManager = pluginConfig.tenantDatabaseManager ?: TenantDatabaseManager(registry)

    onCall { call ->
        val path = call.request.path()

        // Skip tenant check for health checks, metrics, admin, and static assets
        if (path.startsWith("/health") ||
            path.startsWith("/actuator") ||
            path.startsWith("/admin") ||
            path.startsWith("/static") ||
            path == "/favicon.ico"
        ) {
            return@onCall
        }

        // Extract tenant ID from header (primary method), fallback to subdomain
        val headerTenantId = call.request.headers["X-Tenant-ID"]
        val effectiveTenantId = if (!headerTenantId.isNullOrBlank()) {
            headerTenantId.trim()
        } else {
            extractTenantFromSubdomain(call.request.host())
        }

        // Validate tenant ID exists
        if (effectiveTenantId.isNullOrBlank()) {
            call.respondText(
                "Missing X-Tenant-ID header or valid subdomain",
                status = HttpStatusCode.BadRequest
            )
            return@onCall
        }

        // Validate tenant exists and is active
        if (!registry.isValidTenant(effectiveTenantId)) {
            call.respondText(
                "Invalid or inactive tenant: $effectiveTenantId",
                status = HttpStatusCode.Unauthorized
            )
            return@onCall
        }

        // Attach tenant context to call attributes for downstream routes
        call.attributes.put(TenantIdKey, effectiveTenantId)
        call.attributes.put(TenantDbKey, dbManager.getDatabase(effectiveTenantId))
        call.attributes.put(TenantRegistryKey, registry)
    }
}

private fun extractTenantFromSubdomain(host: String?): String? {
    if (host.isNullOrBlank()) return null
    val cleanHost = host.substringBefore(":")
    val parts = cleanHost.split(".")
    return when {
        parts.size >= 3 && parts.first() != "www" -> parts.first()
        parts.size == 2 && parts.last() == "localhost" -> parts.first()
        else -> null
    }
}

/**
 * Extension functions for easy tenant access in routes
 */
fun ApplicationCall.tenantId(): String =
    attributes.getOrNull(TenantIdKey)
        ?: throw IllegalStateException("Tenant ID not found in call context. Ensure TenantPlugin is installed before routing.")

fun ApplicationCall.tenantIdOrNull(): String? =
    attributes.getOrNull(TenantIdKey)

fun ApplicationCall.tenantDatabase(): Database =
    attributes.getOrNull(TenantDbKey)
        ?: throw IllegalStateException("Tenant Database not found in call context.")

/**
 * Route-level feature check to verify a module is enabled for the current hospital
 */
fun ApplicationCall.hasFeature(feature: String): Boolean {
    val id = tenantId()
    val registry = attributes.getOrNull(TenantRegistryKey) ?: return false
    return registry.hasFeature(id, feature)
}