package utumishiorg.example.app.tenant

import com.typesafe.config.Config
import com.typesafe.config.ConfigFactory
import kotlinx.serialization.Serializable
import java.util.concurrent.ConcurrentHashMap

/**
 * Registry for managing hospital tenant configurations.
 * Loads tenant configurations from the master database/config and caches them in memory.
 */
class TenantRegistry(private val config: Config = ConfigFactory.load()) {

    @Serializable
    data class TenantConfig(
        val id: String,
        val name: String,
        val dbUrl: String,
        val dbUser: String,
        val dbPassword: String,
        val active: Boolean = true,
        val features: Map<String, Boolean> = emptyMap(),
        val hospitalName: String = "",
        val logoUrl: String = "",
        val primaryColor: String = "#0066cc",
        val secondaryColor: String = "#ffffff"
    )

    @Serializable
    data class HospitalConfig(
        val tenantId: String,
        val hospitalName: String,
        val logoUrl: String,
        val primaryColor: String = "#0066cc",
        val secondaryColor: String = "#ffffff",
        val features: Map<String, Boolean> = emptyMap()
    ) {
        fun hasFeature(feature: String): Boolean = features[feature] == true
    }

    private val configCache = ConcurrentHashMap<String, TenantConfig>()
    private val featuresCache = ConcurrentHashMap<String, Map<String, Boolean>>()
    private val masterConfig: Config = config.getConfig("database.master")

    /**
     * Get tenant configuration from cache or load from the master database/config.
     */
    fun getTenantConfig(tenantId: String): TenantConfig? {
        return configCache[tenantId] ?: loadFromDatabase(tenantId)?.also { loaded ->
            configCache[tenantId] = loaded
            featuresCache[tenantId] = loaded.features
        }
    }

    private fun loadFromDatabase(tenantId: String): TenantConfig? {
        // TODO: Query master database (tenants + hospital_config tables) via JDBC/HikariCP
        return try {
            val tenantConfig = config.getConfig("tenancy.tenants.$tenantId")
            val parsedFeatures = if (tenantConfig.hasPath("features")) {
                tenantConfig.getObject("features").unwrapped()
                    .mapValues { (_, v) -> v as? Boolean ?: false }
            } else {
                DefaultTenantConfig.demo
            }

            TenantConfig(
                id = tenantId,
                name = tenantConfig.getString("name"),
                dbUrl = tenantConfig.getString("dbUrl"),
                dbUser = tenantConfig.getString("dbUser"),
                dbPassword = tenantConfig.getString("dbPassword"),
                active = if (tenantConfig.hasPath("active")) tenantConfig.getBoolean("active") else true,
                features = parsedFeatures,
                hospitalName = if (tenantConfig.hasPath("hospitalName")) tenantConfig.getString("hospitalName") else "",
                logoUrl = if (tenantConfig.hasPath("logoUrl")) tenantConfig.getString("logoUrl") else "",
                primaryColor = if (tenantConfig.hasPath("primaryColor")) tenantConfig.getString("primaryColor") else "#0066cc",
                secondaryColor = if (tenantConfig.hasPath("secondaryColor")) tenantConfig.getString("secondaryColor") else "#ffffff"
            )
        } catch (e: Exception) {
            if (tenantId == "demo") {
                TenantConfig(
                    id = "demo",
                    name = "Demo Hospital",
                    dbUrl = "jdbc:postgresql://localhost:5432/hospital_demo",
                    dbUser = "postgres",
                    dbPassword = "postgres",
                    active = true,
                    features = DefaultTenantConfig.demo,
                    hospitalName = "Demo Hospital",
                    primaryColor = "#0066cc",
                    secondaryColor = "#ffffff"
                )
            } else {
                null
            }
        }
    }

    fun getTenantConfigBlocking(tenantId: String): TenantConfig? = getTenantConfig(tenantId)

    fun isValidTenant(tenantId: String): Boolean = getTenantConfig(tenantId)?.active == true

    fun hasFeature(tenantId: String, feature: String): Boolean {
        val features = featuresCache.getOrPut(tenantId) {
            getTenantConfig(tenantId)?.features ?: emptyMap()
        }
        return features[feature] == true
    }

    fun getHospitalConfig(tenantId: String): HospitalConfig? {
        val tenant = getTenantConfig(tenantId) ?: return null
        return HospitalConfig(
            tenantId = tenant.id,
            hospitalName = tenant.hospitalName.ifBlank { tenant.name },
            logoUrl = tenant.logoUrl,
            primaryColor = tenant.primaryColor,
            secondaryColor = tenant.secondaryColor,
            features = tenant.features
        )
    }

    fun invalidateCache(tenantId: String) {
        configCache.remove(tenantId)
        featuresCache.remove(tenantId)
    }

    fun getAllTenants(): List<String> {
        // TODO: Query SELECT id FROM tenants WHERE active = true
        return listOf("demo", "master")
    }

    fun isActive(tenantId: String): Boolean = getTenantConfig(tenantId)?.active == true

    object DefaultTenantConfig {
        val demo = mapOf(
            "doctorBooking" to true,
            "inpatientWards" to false,
            "pharmacyInventory" to true,
            "labManagement" to false,
            "mpesaStkPush" to true,
            "insuranceClaims" to true,
            "patientPortal" to true,
            "telemedicine" to false,
            "radiology" to false,
            "pharmacy" to true,
            "inventory" to true,
            "billing" to true,
            "reports" to true
        )
    }
}